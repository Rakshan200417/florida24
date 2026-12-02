import pool from './db';
import { sendContributorSuspensionEmail } from './newsletterEmailService';

export const CONTRIBUTOR_WEEKLY_QUOTA = 5;

let isUsersSchemaEnsured = false;

export async function ensureUsersRoleAndHoldSchema() {
  if (isUsersSchemaEnsured) return;
  try {
    // Ensure role column can accept 'staff_writer' and 'contributor' (in case it was ENUM)
    try {
      await pool.query(`ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'reader'`);
    } catch (e) {}

    const optionalCols = [
      { name: 'is_held', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
      { name: 'hold_reason', definition: "VARCHAR(255) DEFAULT ''" },
      { name: 'hold_released_at', definition: 'DATETIME NULL' },
      { name: 'quota_reset_at', definition: 'DATETIME NULL' },
      { name: 'hold_week', definition: 'INT NULL' },
      { name: 'released_at_count', definition: 'INT NULL' },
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

    // Ensure articles table has submitted_at column for tracking contributor submission timestamps
    try {
      await pool.query(`ALTER TABLE articles ADD COLUMN submitted_at DATETIME NULL`);
    } catch (e: any) {
      if (e?.errno !== 1060 && !e?.message?.includes('Duplicate column')) {
        // ignore duplicate
      }
    }

    isUsersSchemaEnsured = true;
  } catch (err) {
    console.warn('[DB] Could not ensure users role/hold schema:', err);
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
 * Computes Monday 00:00:00 (start of current week) and next Monday 00:00:00 (end of Sunday / weekly reset).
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
  role: string;
  isHeld: boolean;
  holdReason: string;
  weeklyQuota: number;
  submittedThisWeek: number;
  remainingThisWeek: number;
  weekStart: string;
  weekEnd: string;
}

export async function evaluateContributorStatus(email: string): Promise<ContributorStatus> {
  await ensureUsersRoleAndHoldSchema();

  const { weekStart, weekEnd } = getWeekWindow();
  const defaultStatus: ContributorStatus = {
    isContributor: false,
    role: 'staff_writer',
    isHeld: false,
    holdReason: '',
    weeklyQuota: CONTRIBUTOR_WEEKLY_QUOTA,
    submittedThisWeek: 0,
    remainingThisWeek: CONTRIBUTOR_WEEKLY_QUOTA,
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
  };

  if (!email) return defaultStatus;

  try {
    const [userRows]: any = await pool.execute(
      `SELECT id, name, email, role,
              COALESCE(is_held, 0) AS is_held,
              COALESCE(hold_reason, '') AS hold_reason,
              hold_released_at,
              quota_reset_at,
              hold_week,
              released_at_count,
              YEARWEEK(NOW(), 1) AS current_yearweek
       FROM users WHERE LOWER(email) = ? LIMIT 1`,
      [email.toLowerCase().trim()]
    );

    if (!userRows || userRows.length === 0) {
      return defaultStatus;
    }

    const user = userRows[0];
    if (!isContributorRole(user.role)) {
      return { ...defaultStatus, role: user.role || 'staff_writer' };
    }

    const currentYearWeek = Number(user.current_yearweek);

    let isHeld = Boolean(user.is_held);
    let holdReason = user.hold_reason || '';
    const holdWeek = user.hold_week ? Number(user.hold_week) : null;

    // Auto-release after Sunday finishes:
    // If the contributor was automatically held in a previous week (hold_week < currentYearWeek), release hold automatically!
    if (isHeld && holdWeek !== null && holdWeek < currentYearWeek) {
      isHeld = false;
      holdReason = '';
      try {
        await pool.execute(
          `UPDATE users SET is_held = 0, hold_reason = '', hold_week = NULL WHERE id = ?`,
          [user.id]
        );
      } catch (e) {
        console.warn('[Contributor] Failed to auto-release hold for new week:', e);
      }
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedName = (user.name || '').toLowerCase().trim();

    const authorCondition = normalizedName
      ? `(LOWER(writer_email) = ? OR LOWER(writer_name) = ?)`
      : `LOWER(writer_email) = ?`;
    const authorParams = normalizedName ? [normalizedEmail, normalizedName] : [normalizedEmail];

    // Count ONLY articles submitted by the contributor this week (based strictly on submitted_at timestamp)
    const [thisWeekRows]: any = await pool.execute(
      `SELECT COUNT(*) AS cnt FROM articles
       WHERE ${authorCondition}
         AND submitted_at IS NOT NULL
         AND YEARWEEK(submitted_at, 1) = YEARWEEK(NOW(), 1)`,
      authorParams
    );
    const submittedThisWeek = Number(thisWeekRows?.[0]?.cnt || 0);

    // Check if Admin explicitly released the hold AFTER the contributor had already hit the 5-article limit this week
    const holdReleasedAt = user.hold_released_at ? new Date(user.hold_released_at) : null;
    const releasedThisWeek = holdReleasedAt ? holdReleasedAt.getTime() >= weekStart.getTime() : false;
    const releasedAtCount = user.released_at_count !== null && user.released_at_count !== undefined
      ? Number(user.released_at_count)
      : null;
    const releasedAfterReachingLimit = releasedThisWeek && releasedAtCount !== null && releasedAtCount >= CONTRIBUTOR_WEEKLY_QUOTA;

    // Automatic hold when 5 or more articles are submitted within the week (Mon–Sun):
    // Automatically releases after Sunday unless Admin releases early after they hit the limit
    if (!isHeld && !releasedAfterReachingLimit && submittedThisWeek >= CONTRIBUTOR_WEEKLY_QUOTA) {
      isHeld = true;
      holdReason = 'Your weekly limit is over. If you want to submit an article, please contact the admin.';
      try {
        await pool.execute(
          `UPDATE users SET is_held = 1, hold_reason = ?, hold_week = YEARWEEK(NOW(), 1) WHERE id = ?`,
          [holdReason, user.id]
        );
        // Send branded suspension notification email to contributor
        sendContributorSuspensionEmail(user.email, user.name, submittedThisWeek).catch((err) => {
          console.error('[Contributor] Suspension email error:', err);
        });
      } catch (e) {
        console.warn('[Contributor] Failed to persist weekly limit auto-hold:', e);
      }
    }

    return {
      isContributor: true,
      role: 'contributor',
      isHeld,
      holdReason,
      weeklyQuota: CONTRIBUTOR_WEEKLY_QUOTA,
      submittedThisWeek,
      remainingThisWeek: Math.max(0, CONTRIBUTOR_WEEKLY_QUOTA - submittedThisWeek),
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
    };
  } catch (err) {
    console.error('[Contributor] Error evaluating status:', err);
    return defaultStatus;
  }
}

export async function setContributorHold(userId: number | string, hold: boolean, reason?: string) {
  await ensureUsersRoleAndHoldSchema();

  const [rows]: any = await pool.execute(
    `SELECT id, name, email FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );
  const targetUser = rows?.[0];

  if (hold) {
    const finalReason = reason?.trim() || 'Account placed on hold by Admin.';
    await pool.execute(
      `UPDATE users SET is_held = 1, hold_reason = ?, hold_week = NULL, released_at_count = NULL WHERE id = ?`,
      [finalReason, userId]
    );
    if (targetUser?.email) {
      sendContributorSuspensionEmail(targetUser.email, targetUser.name, CONTRIBUTOR_WEEKLY_QUOTA).catch((err) => {
        console.error('[Contributor] Manual hold email error:', err);
      });
    }
  } else {
    // Record current weekly submission count so releasing at 0/5 won't disable auto-hold at 5/5,
    // while releasing at >=5/5 explicitly allows urgent submissions for the rest of the week.
    let currentCount = 0;
    if (targetUser?.email) {
      const normalizedEmail = targetUser.email.toLowerCase().trim();
      const normalizedName = (targetUser.name || '').toLowerCase().trim();
      const authorCondition = normalizedName
        ? `(LOWER(writer_email) = ? OR LOWER(writer_name) = ?)`
        : `LOWER(writer_email) = ?`;
      const authorParams = normalizedName ? [normalizedEmail, normalizedName] : [normalizedEmail];
      const [cntRows]: any = await pool.execute(
        `SELECT COUNT(*) AS cnt FROM articles
         WHERE ${authorCondition}
           AND submitted_at IS NOT NULL
           AND YEARWEEK(submitted_at, 1) = YEARWEEK(NOW(), 1)`,
        authorParams
      );
      currentCount = Number(cntRows?.[0]?.cnt || 0);
    }

    await pool.execute(
      `UPDATE users SET is_held = 0, hold_reason = '', hold_released_at = NOW(), hold_week = NULL, released_at_count = ? WHERE id = ?`,
      [currentCount, userId]
    );
  }
}
