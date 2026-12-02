import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { getAuthUser } from '@/lib/auth';
import {
  ensureUsersRoleAndHoldSchema,
  evaluateContributorStatus,
  setContributorHold,
  isContributorRole,
} from '@/lib/contributorService';

const DEFAULT_ADMIN_EMAILS = [
  'akramyoonos006@gmail.com',
  'geethliyanage979@gmail.com',
];
const DEFAULT_ADMIN_PASS = 'pass123#';

const isDefaultAdmin = (email?: string | null): boolean => {
  if (!email) return false;
  return DEFAULT_ADMIN_EMAILS.includes(email.toLowerCase().trim());
};

async function ensureDefaultAdmin() {
  try {
    for (const adminEmail of DEFAULT_ADMIN_EMAILS) {
      const [rows]: any = await pool.execute(
        'SELECT id, role, password FROM users WHERE LOWER(email) = ?',
        [adminEmail]
      );
      if (rows.length === 0) {
        const hashedPass = await bcrypt.hash(DEFAULT_ADMIN_PASS, 10);
        await pool.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          ['Default Admin', adminEmail, hashedPass, 'admin']
        );
      } else if (rows[0].role !== 'admin') {
        await pool.execute('UPDATE users SET role = "admin" WHERE id = ?', [rows[0].id]);
      }
    }
  } catch (err) {
    console.warn('Could not auto-ensure default admin in users table:', err);
  }
}

// GET /api/users
export async function GET() {
  try {
    await ensureUsersRoleAndHoldSchema();
    await ensureDefaultAdmin();

    const [rows]: any = await pool.query(`
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.role,
        COALESCE(u.is_held, 0) AS is_held,
        COALESCE(u.hold_reason, '') AS hold_reason,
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
          return {
            ...u,
            is_held: status.isHeld ? 1 : 0,
            hold_reason: status.holdReason,
            submitted_this_week: status.submittedThisWeek,
            weekly_quota: status.weeklyQuota,
          };
        }
        return {
          ...u,
          is_held: 0,
          hold_reason: '',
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
    await ensureDefaultAdmin();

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

    // Only default admin can create another admin
    if (role === 'admin' && !isDefaultAdmin(effectiveAdminEmail)) {
      return NextResponse.json({ error: 'Only default admin can create admin users' }, { status: 403 });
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

    // No one can delete default admin
    if (isDefaultAdmin(userToDelete.email)) {
      return NextResponse.json({ error: 'Cannot delete the default admin' }, { status: 403 });
    }

    // Normal admin can ONLY delete reader and writer
    if (!isDefaultAdmin(effectiveAdminEmail)) {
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

    // No one can edit default admin data except default admin themselves
    const isTargetDefaultAdmin = isDefaultAdmin(userToUpdate.email);
    if (isTargetDefaultAdmin && !isDefaultAdmin(effectiveAdminEmail)) {
      return NextResponse.json({ error: 'Cannot edit default admin account' }, { status: 403 });
    }

    // Cannot demote default admin role
    const newRole = role || userToUpdate.role;
    if (isTargetDefaultAdmin && newRole !== 'admin') {
      return NextResponse.json({ error: 'Cannot change default admin role' }, { status: 403 });
    }

    // Normal admin can ONLY edit reader and writer data (or their own name/password)
    if (!isDefaultAdmin(effectiveAdminEmail)) {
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
    const clearHoldClause = !isContributorRole(newRole) ? ', is_held = 0, hold_reason = ""' : '';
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

// PATCH /api/users (Manual Hold / Release Hold for Contributors)
export async function PATCH(request: Request) {
  try {
    await ensureUsersRoleAndHoldSchema();
    const { id, is_held, hold_reason, loggedInEmail } = await request.json();

    if (!id || typeof is_held !== 'boolean') {
      return NextResponse.json({ error: 'User ID and boolean is_held are required' }, { status: 400 });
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

    if (!isContributorRole(userRows[0].role)) {
      return NextResponse.json({ error: 'Only contributor accounts can be placed on hold' }, { status: 400 });
    }

    await setContributorHold(id, is_held, hold_reason);
    return NextResponse.json({ success: true, is_held });
  } catch (error: any) {
    console.error('Error toggling contributor hold:', error);
    return NextResponse.json({ error: 'Failed to update hold status' }, { status: 500 });
  }
}
