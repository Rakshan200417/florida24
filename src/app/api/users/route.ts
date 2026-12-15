import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { getAuthUser } from '@/lib/auth';
import {
  ensureUsersRoleAndHoldSchema,
  evaluateContributorStatus,
  runWeeklyContributorSweep,
  setUserBlocked,
  isContributorRole,
  isStaffWriterRole,
  isAuthorDashboardRole,
} from '@/lib/contributorService';

const SUPER_ADMIN_EMAILS = [
  'direct@florida24news.com',
  'akramyoonos006@gmail.com',
  'geethliyanage979@gmail.com',
];
const DEFAULT_ADMIN_PASS = 'pass123#';

const isSuperAdmin = (email?: string | null): boolean => {
  if (!email) return false;
  return SUPER_ADMIN_EMAILS.includes(email.toLowerCase().trim());
};

async function ensureSuperAdmins() {
  try {
    for (const adminEmail of SUPER_ADMIN_EMAILS) {
      const [rows]: any = await pool.execute(
        'SELECT id, name, role, password FROM users WHERE LOWER(email) = ?',
        [adminEmail]
      );
      if (rows.length === 0) {
        const hashedPass = await bcrypt.hash(DEFAULT_ADMIN_PASS, 10);
        await pool.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          ['Super Admin', adminEmail, hashedPass, 'admin']
        );
      } else if (rows[0].role !== 'admin' || rows[0].name === 'Default Admin') {
        await pool.execute('UPDATE users SET role = "admin", name = "Super Admin" WHERE id = ?', [rows[0].id]);
      }
    }
  } catch (err) {
    console.warn('Could not auto-ensure super admins in users table:', err);
  }
}

// GET /api/users
export async function GET() {
  try {
    await ensureUsersRoleAndHoldSchema();
    await ensureSuperAdmins();
    await runWeeklyContributorSweep(false);

    const [rows]: any = await pool.query(`
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.role,
        COALESCE(u.is_held, 0) AS is_held,
        COALESCE(u.hold_reason, '') AS hold_reason,
        u.blocked_at,
        COALESCE(u.blocked_by, '') AS blocked_by,
        u.created_at,
        COALESCE(NULLIF(pd.avatar_url, ''), NULLIF(u.avatar_url, ''), '') AS avatar_url,
        COALESCE(pd.bio, '') AS bio,
        COALESCE(pd.linkedin_profile, '') AS linkedin_profile
      FROM users u
      LEFT JOIN profile_details pd ON u.email = pd.email
      ORDER BY u.created_at DESC
    `);

    const enrichedUsers = await Promise.all(
      (rows || []).map(async (u: any) => {
        if (isContributorRole(u.role)) {
          const status = await evaluateContributorStatus(u.email);
          const inferredSource =
            u.blocked_by ||
            (status.holdReason?.toLowerCase().includes('missed') ||
            status.holdReason?.toLowerCase().includes('did not complete') ||
            status.holdReason?.toLowerCase().includes('last week')
              ? 'auto'
              : 'admin');
          return {
            ...u,
            is_held: status.isBlocked ? 1 : 0,
            is_blocked: status.isBlocked ? 1 : 0,
            hold_reason: status.holdReason,
            blocked_by: status.isBlocked ? inferredSource : '',
            blocked_at: status.isBlocked ? (u.blocked_at || u.created_at || new Date().toISOString()) : null,
            submitted_this_week: status.submittedThisWeek,
            weekly_quota: status.weeklyQuota,
          };
        }
        if (isStaffWriterRole(u.role)) {
          const isBlocked = Boolean(u.is_held);
          return {
            ...u,
            is_held: isBlocked ? 1 : 0,
            is_blocked: isBlocked ? 1 : 0,
            hold_reason: u.hold_reason || '',
            blocked_by: isBlocked ? (u.blocked_by || 'admin') : '',
            blocked_at: isBlocked ? (u.blocked_at || u.created_at || new Date().toISOString()) : null,
            submitted_this_week: null,
            weekly_quota: null,
          };
        }
        return {
          ...u,
          is_held: 0,
          is_blocked: 0,
          hold_reason: '',
          blocked_by: '',
          blocked_at: null,
          submitted_this_week: null,
          weekly_quota: null,
        };
      })
    );

    return NextResponse.json({ users: enrichedUsers });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

// POST /api/users
export async function POST(request: Request) {
  try {
    await ensureUsersRoleAndHoldSchema();
    await ensureSuperAdmins();

    const { name, email, password, role, loggedInEmail } = await request.json();
    if (!email || !password || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify session user or fallback during transition
    const sessionUser = getAuthUser(request);
    const effectiveAdminEmail = sessionUser?.email || loggedInEmail;

    if (sessionUser && sessionUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    // Only super admin can create another admin
    if (role === 'admin' && !isSuperAdmin(effectiveAdminEmail)) {
      return NextResponse.json({ error: 'Only Super Admin can create admin users' }, { status: 403 });
    }

    // Hash password with bcrypt before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name || '', email, hashedPassword, role]
    );
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error adding user:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to add user' }, { status: 500 });
  }
}

// DELETE /api/users?id=X&loggedInEmail=...
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const loggedInUserEmail = searchParams.get('loggedInEmail');

    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const sessionUser = getAuthUser(request);
    const effectiveAdminEmail = sessionUser?.email || loggedInUserEmail;

    if (sessionUser && sessionUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    // Check who we are deleting
    const [userRows]: any = await pool.execute('SELECT email, role FROM users WHERE id = ?', [id]);
    if (userRows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const userToDelete = userRows[0];

    // No one can delete super admin
    if (isSuperAdmin(userToDelete.email)) {
      return NextResponse.json({ error: 'Cannot delete a Super Admin' }, { status: 403 });
    }

    // Normal admin can ONLY delete reader and writer
    if (!isSuperAdmin(effectiveAdminEmail)) {
      if (userToDelete.role === 'admin') {
        return NextResponse.json({ error: 'Normal admin can only delete reader and writer accounts' }, { status: 403 });
      }
    }

    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}

// PUT /api/users
export async function PUT(request: Request) {
  try {
    const { id, name, email, password, role, loggedInEmail } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const sessionUser = getAuthUser(request);
    const effectiveAdminEmail = sessionUser?.email || loggedInEmail;

    if (sessionUser && sessionUser.role !== 'admin' && sessionUser.id !== id) {
      return NextResponse.json({ error: 'Unauthorized: Cannot edit other users' }, { status: 403 });
    }

    // Check who we are editing
    const [userRows]: any = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (userRows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const userToUpdate = userRows[0];

    // No one can edit super admin data except super admin themselves
    const isTargetSuperAdmin = isSuperAdmin(userToUpdate.email);
    if (isTargetSuperAdmin && !isSuperAdmin(effectiveAdminEmail)) {
      return NextResponse.json({ error: 'Cannot edit Super Admin account' }, { status: 403 });
    }

    // Cannot demote super admin role
    const newRole = role || userToUpdate.role;
    if (isTargetSuperAdmin && newRole !== 'admin') {
      return NextResponse.json({ error: 'Cannot change Super Admin role' }, { status: 403 });
    }

    // Normal admin can ONLY edit reader and writer data (or their own name/password)
    if (!isSuperAdmin(effectiveAdminEmail)) {
      if (userToUpdate.role === 'admin' && userToUpdate.email !== effectiveAdminEmail) {
        return NextResponse.json({ error: 'Normal admin can only edit reader and writer accounts' }, { status: 403 });
      }
      if (newRole === 'admin' && userToUpdate.role !== 'admin') {
        return NextResponse.json({ error: 'Normal admin cannot promote users to admin' }, { status: 403 });
      }
    }

    // Check email uniqueness if email changed
    const targetEmail = email ? email.trim() : userToUpdate.email;
    if (targetEmail.toLowerCase() !== userToUpdate.email.toLowerCase()) {
      const [emailCheck]: any = await pool.execute('SELECT id FROM users WHERE email = ? AND id != ?', [targetEmail, id]);
      if (emailCheck.length > 0) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
    }

    const newName = name !== undefined ? name : userToUpdate.name;

    // If password is provided and non-empty, hash and update password as well
    const clearHoldClause = !isAuthorDashboardRole(newRole) ? ', is_held = 0, hold_reason = ""' : '';
    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password.trim(), 10);
      await pool.execute(
        `UPDATE users SET name = ?, email = ?, password = ?, role = ?${clearHoldClause} WHERE id = ?`,
        [newName, targetEmail, hashedPassword, newRole, id]
      );
    } else {
      await pool.execute(
        `UPDATE users SET name = ?, email = ?, role = ?${clearHoldClause} WHERE id = ?`,
        [newName, targetEmail, newRole, id]
      );
    }

    // Keep articles synced with updated user name and email
    try {
      await pool.execute(
        'UPDATE articles SET writer_name = ?, writer_email = ? WHERE writer_email = ? OR writer_name = ?',
        [newName, targetEmail, userToUpdate.email, userToUpdate.name]
      );
    } catch (e) {
      console.warn('Could not sync articles author info:', e);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error updating user:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

// PATCH /api/users (Block / Unblock Staff Writers and Contributors)
export async function PATCH(request: Request) {
  try {
    await ensureUsersRoleAndHoldSchema();
    const body = await request.json();
    const { id, is_held, is_blocked, hold_reason, loggedInEmail } = body;
    const targetBlocked = typeof is_blocked === 'boolean' ? is_blocked : is_held;

    if (!id || typeof targetBlocked !== 'boolean') {
      return NextResponse.json({ error: 'User ID and boolean block status are required' }, { status: 400 });
    }

    const sessionUser = getAuthUser(request);
    if (sessionUser && sessionUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }
    if (!sessionUser && !loggedInEmail) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [userRows]: any = await pool.execute('SELECT id, role FROM users WHERE id = ?', [id]);
    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!isAuthorDashboardRole(userRows[0].role)) {
      return NextResponse.json({ error: 'Only Staff Writer and Contributor accounts can be blocked' }, { status: 400 });
    }

    await setUserBlocked(id, targetBlocked, hold_reason);
    return NextResponse.json({ success: true, is_held: targetBlocked, is_blocked: targetBlocked });
  } catch (error: any) {
    console.error('Error toggling user block status:', error);
    return NextResponse.json({ error: 'Failed to update block status' }, { status: 500 });
  }
}
