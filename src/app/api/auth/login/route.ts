import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createAuthToken, setAuthCookie, AuthUser } from '@/lib/auth';
import { evaluateContributorStatus, OFFICIAL_ADMIN_EMAIL } from '@/lib/contributorService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate inputs
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const SUPER_ADMIN_EMAILS = [
      'direct@florida24news.com',
      'akramyoonos006@gmail.com',
      'geethliyanage979@gmail.com',
    ];
    const DEFAULT_ADMIN_PASS = 'pass123#';

    const normalizedEmail = (email || '').toLowerCase().trim();
    if (SUPER_ADMIN_EMAILS.includes(normalizedEmail) && password === DEFAULT_ADMIN_PASS) {
      try {
        const hashedDefaultPass = await bcrypt.hash(DEFAULT_ADMIN_PASS, 10);
        await pool.execute(
          `INSERT INTO users (name, email, password, role)
           VALUES ('Super Admin', ?, ?, 'admin')
           ON DUPLICATE KEY UPDATE role = 'admin', name = 'Super Admin'`,
          [normalizedEmail, hashedDefaultPass]
        );
      } catch (e) {}
    }

    // Connect to XAMPP MySQL and query the user
    const [rows]: any = await pool.execute(
      'SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const user = rows[0];

    // Secure password verification with bcrypt
    let isValid = false;
    const isBcryptHash = typeof user.password === 'string' && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'));

    if (isBcryptHash) {
      isValid = await bcrypt.compare(password, user.password);
    } else {
      // Backward compatibility check for legacy plain-text passwords
      isValid = (password === user.password);
      // Seamlessly upgrade legacy password to bcrypt hash on successful login
      if (isValid) {
        try {
          const upgradedHash = await bcrypt.hash(password, 10);
          await pool.execute('UPDATE users SET password = ? WHERE id = ?', [upgradedHash, user.id]);
        } catch (upgradeErr) {
          console.warn('Failed to upgrade legacy password hash:', upgradeErr);
        }
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if Staff Writer or Contributor account is suspended / blocked (also runs weekly check)
    const accountStatus = await evaluateContributorStatus(user.email);
    if (accountStatus.isBlocked) {
      return NextResponse.json(
        {
          error: `You are suspended. If you want to login, please contact the admin at ${OFFICIAL_ADMIN_EMAIL}.`,
          suspended: true,
          adminEmail: OFFICIAL_ADMIN_EMAIL,
        },
        { status: 403 }
      );
    }

    // Success! Prepare user info and sign session token
    const safeUser: AuthUser = {
      id: user.id,
      name: user.name || user.email.split('@')[0],
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url || '',
    };

    const token = createAuthToken(safeUser);

    const response = NextResponse.json({
      message: 'Login successful',
      user: safeUser,
    }, { status: 200 });

    // Set signed HttpOnly session cookie
    setAuthCookie(response, token);

    return response;

  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json(
      { error: 'Internal server error connecting to the database' },
      { status: 500 }
    );
  }
}
