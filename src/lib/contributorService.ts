import pool from './db';
import {
  OFFICIAL_ADMIN_EMAIL,
  sendAccountSuspensionEmail,
  sendContributorReminderEmail,
} from './newsletterEmailService';

export const CONTRIBUTOR_WEEKLY_QUOTA = 5;
export { OFFICIAL_ADMIN_EMAIL };

let isUsersSchemaEnsured = false;

declare global {
  var _lastWeeklyContributorSweepAt: number | undefined;
}

export async function ensureUsersRoleAndHoldSchema() {
  if (isUsersSchemaEnsured) return;
  try {
    try {
      await pool.query(`ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'reader'`);
    } catch (e) {}

    const optionalCols = [
      { name: 'is_held', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
      { name: 'hold_reason', definition: "VARCHAR(500) DEFAULT ''" },
      { name: 'hold_released_at', definition: 'DATETIME NULL' },
      { name: 'quota_reset_at', definition: 'DATETIME NULL' },
      { name: 'hold_week', definition: 'INT NULL' },
      { name: 'released_at_count', definition: 'INT NULL' },
      { name: 'reminder_sent_week', definition: 'INT NULL' },
      { name: 'missed_quota_checked_week', definition: 'INT NULL' },
      { name: 'blocked_at', definition: 'DATETIME NULL' },
      { name: 'blocked_by', definition: "VARCHAR(50) NULL DEFAULT NULL" },
    ];

    for (const col of optionalCols) {
      try {
        await pool.query(`ALTER TABLE users ADD COLUMN ${col.name} ${col.definition}`);
      } catch (e: any) {
        if (e?.errno !== 1060 && !e?.message?.includes('Duplicate column')) {
          // ignore duplicate
        }
      }
    }

    try {
      await pool.query(`ALTER TABLE articles ADD COLUMN submitted_at DATETIME NULL`);
    } catch (e: any) {
      if (e?.errno !== 1060 && !e?.message?.includes('Duplicate column')) {
        // ignore duplicate
      }
    }

    isUsersSchemaEnsured = true;
  } catch (err) {
    console.warn('[DB] Could not ensure users role/block schema:', err);
  }
}

export function isStaffWriterRole(role?: string | null): boolean {
  const r = (role || '').toLowerCase().trim();
  return r === 'staff_writer' || r === 'writer';
}

export function isContributorRole(role?: string | null): boolean {
  return (role || '').toLowerCase().trim() === 'contributor';
}

export function isAuthorDashboardRole(role?: string | null): boolean {
  return isStaffWriterRole(role) || isContributorRole(role);
}

export function formatRoleLabel(role?: string | null): string {
  const r = (role || '').toLowerCase().trim();
  if (r === 'admin') return 'Admin';
  if (r === 'staff_writer' || r === 'writer') return 'Staff Writer';
  if (r === 'contributor') return 'Contributor';
  return 'Reader';
}

/**
 * Computes Monday 00:00:00 (start of current week) and next Monday 00:00:00 (reset boundary).
 */
export function getWeekWindow(now: Date = new Date()) {
  const day = now.getDay(); // 0 (Sun) .. 6 (Sat)
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() + diffToMonday);
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);
  weekEnd.setHours(0, 0, 0, 0);

  return { weekStart, weekEnd };
}

export interface ContributorStatus {
  isContributor: boolean;
  isStaffWriter: boolean;
  role: string;
  isHeld: boolean; // Kept for compatibility — represents Blocked / Suspended state
  isBlocked: boolean;
  holdReason: string;
  weeklyQuota: number;
  submittedThisWeek: number;
  remainingThisWeek: number;
  quotaCompleted: boolean;
  isSundayReminderWindow: boolean;
  weekStart: string;
  weekEnd: string;
  adminEmail: string;
}

async function countSubmittedArticlesForYearWeek(
  email: string,
  name: string | null | undefined,
  yearWeek: number
): Promise<number> {
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedName = (name || '').toLowerCase().trim();

  const authorCondition = normalizedName
    ? `(LOWER(writer_email) = ? OR LOWER(writer_name) = ?)`
    : `LOWER(writer_email) = ?`;
  const authorParams: any[] = normalizedName
    ? [normalizedEmail, normalizedName, yearWeek]
    : [normalizedEmail, yearWeek];

  const [rows]: any = await pool.execute(
    `SELECT COUNT(*) AS cnt FROM articles
     WHERE ${authorCondition}
       AND submitted_at IS NOT NULL
       AND YEARWEEK(submitted_at, 1) = ?`,
    authorParams
  );
  return Number(rows?.[0]?.cnt || 0);
}

/**
 * Evaluates a single user's status:
 * - For Staff Writers: checks manual Admin block status (`is_held`).
 * - For Contributors:
 *   1. Weekly quota is 5 articles (Mon 00:00 – Sun 23:59).
 *   2. On Sunday (starting 00:00 AM): if < 5 articles submitted this week, sends Reminder Email once.
 *   3. At Monday 00:00 AM (new week):
 *      - If contributor completed 5/5 in previous week -> counter resets to 0/5 automatically, stays active.
 *      - If contributor did NOT submit 5/5 in previous week (and existed during previous week) ->
 *        auto-suspends/blocks account and sends branded suspension email mentioning official admin email.
 */
export async function evaluateContributorStatus(email: string): Promise<ContributorStatus> {
  await ensureUsersRoleAndHoldSchema();

  const now = new Date();
  const { weekStart, weekEnd } = getWeekWindow(now);
  const isSunday = now.getDay() === 0;

  const defaultStatus: ContributorStatus = {
    isContributor: false,
    isStaffWriter: false,
    role: 'reader',
    isHeld: false,
    isBlocked: false,
    holdReason: '',
    weeklyQuota: CONTRIBUTOR_WEEKLY_QUOTA,
    submittedThisWeek: 0,
    remainingThisWeek: CONTRIBUTOR_WEEKLY_QUOTA,
    quotaCompleted: false,
    isSundayReminderWindow: isSunday,
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    adminEmail: OFFICIAL_ADMIN_EMAIL,
  };

  if (!email) return defaultStatus;

  try {
    const [userRows]: any = await pool.execute(
      `SELECT id, name, email, role, created_at,
              COALESCE(is_held, 0) AS is_held,
              COALESCE(hold_reason, '') AS hold_reason,
              hold_released_at,
              hold_week,
              reminder_sent_week,
              missed_quota_checked_week,
              YEARWEEK(NOW(), 1) AS current_yearweek,
              YEARWEEK(DATE_SUB(NOW(), INTERVAL 7 DAY), 1) AS prev_yearweek,
              DAYOFWEEK(NOW()) AS mysql_dayofweek
       FROM users WHERE LOWER(email) = ? LIMIT 1`,
      [email.toLowerCase().trim()]
    );

    if (!userRows || userRows.length === 0) {
      return defaultStatus;
    }

    const user = userRows[0];
    const isStaff = isStaffWriterRole(user.role);
    const isContrib = isContributorRole(user.role);
    let isBlocked = Boolean(user.is_held);
    let blockReason = user.hold_reason || '';

    // Staff Writers (or Readers/Admins) — only manual block applies (no weekly quota)
    if (!isContrib) {
      return {
        ...defaultStatus,
        isStaffWriter: isStaff,
        role: user.role || 'reader',
        isHeld: isBlocked,
        isBlocked,
        holdReason: blockReason,
      };
    }

    const currentYearWeek = Number(user.current_yearweek);
    const prevYearWeek = Number(user.prev_yearweek);
    const isMySqlSunday = Number(user.mysql_dayofweek) === 1; // MySQL DAYOFWEEK: 1 = Sunday

    // Rule 4: Monday 00:00 AM Missed-Quota Auto-Suspension Check
    // Only check contributors who were already active during the previous week (created before current weekStart
    // and not unblocked after current weekStart) and have not yet been evaluated for prevYearWeek.
    const checkedWeek = user.missed_quota_checked_week ? Number(user.missed_quota_checked_week) : 0;
    const createdAt = user.created_at ? new Date(user.created_at) : null;
    const releasedAt = user.hold_released_at ? new Date(user.hold_released_at) : null;

    const existedBeforeThisWeek = createdAt ? createdAt.getTime() < weekStart.getTime() : false;
    const unblockedThisWeek = releasedAt ? releasedAt.getTime() >= weekStart.getTime() : false;

    if (!isBlocked && existedBeforeThisWeek && !unblockedThisWeek && checkedWeek < prevYearWeek) {
      const prevWeekSubmitted = await countSubmittedArticlesForYearWeek(
        user.email,
        user.name,
        prevYearWeek
      );

      if (prevWeekSubmitted < CONTRIBUTOR_WEEKLY_QUOTA) {
        isBlocked = true;
        blockReason = `Account suspended: You submitted ${prevWeekSubmitted}/${CONTRIBUTOR_WEEKLY_QUOTA} articles last week and did not complete the required 5 articles. Please contact admin at ${OFFICIAL_ADMIN_EMAIL} to be reassigned as a contributor.`;

        try {
          await pool.execute(
            `UPDATE users
             SET is_held = 1,
                 hold_reason = ?,
                 hold_week = ?,
                 missed_quota_checked_week = ?,
                 blocked_at = NOW(),
                 blocked_by = 'auto'
             WHERE id = ?`,
            [blockReason, prevYearWeek, prevYearWeek, user.id]
          );

          const emailRes = await sendAccountSuspensionEmail(
            user.email,
            user.name,
            'contributor',
            `Your Florida 24 <strong>Contributor</strong> account has been automatically suspended because you submitted <strong>${prevWeekSubmitted}/${CONTRIBUTOR_WEEKLY_QUOTA} articles</strong> last week and did not complete the required 5/5 articles before Monday 00:00 AM.`
          );
          if (!emailRes.success) {
            console.error('[Contributor] Auto-suspension email failed:', emailRes.error);
          }
        } catch (e) {
          console.warn('[Contributor] Failed to persist missed-quota auto-suspension:', e);
        }
      } else {
        // Met 5/5 last week! Record evaluation so Monday 00:00 reset keeps them active at 0/5.
        try {
          await pool.execute(
            `UPDATE users SET missed_quota_checked_week = ? WHERE id = ?`,
            [prevYearWeek, user.id]
          );
        } catch (e) {}
      }
    }

    // Rule 1 & 3: Count articles submitted during the CURRENT week (Mon 00:00 – Sun 23:59)
    // Automatically resets to 0/5 after Monday 00:00 AM when YEARWEEK(NOW(), 1) advances.
    const submittedThisWeek = await countSubmittedArticlesForYearWeek(
      user.email,
      user.name,
      currentYearWeek
    );
    const remainingThisWeek = Math.max(0, CONTRIBUTOR_WEEKLY_QUOTA - submittedThisWeek);
    const quotaCompleted = submittedThisWeek >= CONTRIBUTOR_WEEKLY_QUOTA;

    // Rule 2: Sunday 00:00 AM Reminder Email
    // If contributor is active and has submitted fewer than 5 articles on Sunday (e.g. 4 by Saturday -> 1 remaining),
    // send reminder email once for this week.
    const reminderSentWeek = user.reminder_sent_week ? Number(user.reminder_sent_week) : 0;
    if (!isBlocked && (isMySqlSunday || isSunday) && remainingThisWeek > 0 && reminderSentWeek < currentYearWeek) {
      try {
        const remRes = await sendContributorReminderEmail(
          user.email,
          user.name,
          submittedThisWeek,
          remainingThisWeek
        );
        if (remRes.success) {
          await pool.execute(
            `UPDATE users SET reminder_sent_week = ? WHERE id = ?`,
            [currentYearWeek, user.id]
          );
        } else {
          console.error('[Contributor] Sunday reminder email failed (will retry):', remRes.error);
        }
      } catch (e) {
        console.warn('[Contributor] Failed to trigger Sunday reminder:', e);
      }
    }

    return {
      isContributor: true,
      isStaffWriter: false,
      role: 'contributor',
      isHeld: isBlocked,
      isBlocked,
      holdReason: blockReason,
      weeklyQuota: CONTRIBUTOR_WEEKLY_QUOTA,
      submittedThisWeek,
      remainingThisWeek,
      quotaCompleted,
      isSundayReminderWindow: isMySqlSunday || isSunday,
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      adminEmail: OFFICIAL_ADMIN_EMAIL,
    };
  } catch (err) {
    console.error('[Contributor] Error evaluating status:', err);
    return defaultStatus;
  }
}

/**
 * Sweeps all active contributors to dispatch Sunday 00:00 AM reminders
 * and Monday 00:00 AM missed-quota auto-suspensions.
 * Throttled in-memory when `force` is false so normal API calls stay fast.
 */
export async function runWeeklyContributorSweep(force: boolean = false): Promise<{
  checked: number;
  suspended: number;
  remindedWindow: boolean;
}> {
  const nowMs = Date.now();
  if (!force && global._lastWeeklyContributorSweepAt && nowMs - global._lastWeeklyContributorSweepAt < 15 * 60 * 1000) {
    return { checked: 0, suspended: 0, remindedWindow: new Date().getDay() === 0 };
  }
  global._lastWeeklyContributorSweepAt = nowMs;

  await ensureUsersRoleAndHoldSchema();

  try {
    const [rows]: any = await pool.query(
      `SELECT email FROM users WHERE LOWER(role) = 'contributor' AND COALESCE(is_held, 0) = 0`
    );
    let suspended = 0;
    for (const row of rows || []) {
      const status = await evaluateContributorStatus(row.email);
      if (status.isBlocked) suspended++;
    }
    return {
      checked: (rows || []).length,
      suspended,
      remindedWindow: new Date().getDay() === 0,
    };
  } catch (err) {
    console.warn('[ContributorSweep] Error during weekly sweep:', err);
    return { checked: 0, suspended: 0, remindedWindow: new Date().getDay() === 0 };
  }
}

/**
 * Blocks or unblocks a Staff Writer or Contributor account.
 * - Blocking sets `is_held = 1` and sends a branded suspension email mentioning the official admin email.
 * - Unblocking sets `is_held = 0`, records `hold_released_at = NOW()`, and marks previous week checked
 *   so the unblocked contributor is not immediately re-suspended for a prior missed week.
 */
export async function setUserBlocked(
  userId: number | string,
  blocked: boolean,
  reason?: string
) {
  await ensureUsersRoleAndHoldSchema();

  const [rows]: any = await pool.execute(
    `SELECT id, name, email, role, YEARWEEK(DATE_SUB(NOW(), INTERVAL 7 DAY), 1) AS prev_yearweek
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );
  const targetUser = rows?.[0];
  if (!targetUser) {
    throw new Error('User not found');
  }

  const isContrib = isContributorRole(targetUser.role);
  const roleType: 'contributor' | 'staff_writer' = isContrib ? 'contributor' : 'staff_writer';

  if (blocked) {
    const finalReason =
      reason?.trim() ||
      (isContrib
        ? `Account suspended by Admin. Contact ${OFFICIAL_ADMIN_EMAIL} to be reassigned as a contributor.`
        : `Account suspended by Admin. Contact ${OFFICIAL_ADMIN_EMAIL} to be reassigned as a writer.`);

    await pool.execute(
      `UPDATE users SET is_held = 1, hold_reason = ?, hold_week = NULL, blocked_at = NOW(), blocked_by = 'admin' WHERE id = ?`,
      [finalReason, userId]
    );

    if (targetUser.email) {
      const emailRes = await sendAccountSuspensionEmail(
        targetUser.email,
        targetUser.name,
        roleType,
        isContrib
          ? `Your Florida 24 <strong>Contributor</strong> account has been suspended by the administrator.`
          : `Your Florida 24 <strong>Staff Writer</strong> account has been suspended by the administrator.`
      );
      if (!emailRes.success) {
        console.error('[AccountBlock] Suspension email failed:', emailRes.error);
      }
    }
  } else {
    const prevYearWeek = Number(targetUser.prev_yearweek || 0);
    await pool.execute(
      `UPDATE users
       SET is_held = 0,
           hold_reason = '',
           hold_week = NULL,
           blocked_at = NULL,
           blocked_by = NULL,
           hold_released_at = NOW(),
           missed_quota_checked_week = ?
       WHERE id = ?`,
      [prevYearWeek, userId]
    );
  }
}

// Backwards-compatible alias
export async function setContributorHold(userId: number | string, hold: boolean, reason?: string) {
  return setUserBlocked(userId, hold, reason);
}
