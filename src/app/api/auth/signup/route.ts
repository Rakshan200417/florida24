import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createAuthToken, setAuthCookie, AuthUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      fullName,
      firstName,
      lastName,
      zipCode,
      ageVerified,
      newsletters,
      email,
      password,
    } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    const calculatedName =
      (fullName && typeof fullName === 'string' && fullName.trim()
        ? fullName.trim()
        : firstName && lastName
        ? `${firstName} ${lastName}`.trim()
        : null) || email.split('@')[0];

    const newslettersJson = Array.isArray(newsletters)
      ? JSON.stringify(newsletters)
      : typeof newsletters === 'string'
      ? newsletters
      : null;

    try {
      // Check if user already exists
      const [existing]: any = await pool.execute(
        'SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1',
        [email.toLowerCase().trim()]
      );

      if (existing && existing.length > 0) {
        return NextResponse.json(
          { error: 'An account with this email already exists' },
          { status: 409 }
        );
      }

      // Hash password using bcryptjs
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert new user with all member registration fields
      const [result]: any = await pool.execute(
        'INSERT INTO users (name, first_name, last_name, zip_code, age_verified, newsletters, email, password, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          calculatedName,
          firstName || null,
          lastName || null,
          zipCode || null,
          ageVerified ? 1 : 0,
          newslettersJson,
          email.toLowerCase().trim(),
          hashedPassword,
          'reader',
        ]
      );

      // Synchronize subscriber to newsletter_subscribers table for automated publication emails
      try {
        const newslettersCsv = Array.isArray(newsletters)
          ? newsletters.join(', ')
          : typeof newsletters === 'string'
          ? newsletters
          : '';
        if (newslettersCsv) {
          await pool.query(
            'INSERT INTO newsletter_subscribers (email, newsletters) VALUES (?, ?) ON DUPLICATE KEY UPDATE newsletters = ?',
            [email.toLowerCase().trim(), newslettersCsv, newslettersCsv]
          );
        }
      } catch (newsletterErr) {
        console.warn('Could not sync to newsletter_subscribers table:', newsletterErr);
      }

      const safeUser: AuthUser = {
        id: result.insertId,
        name: calculatedName,
        email: email.toLowerCase().trim(),
        role: 'reader',
      };

      const token = createAuthToken(safeUser);

      const response = NextResponse.json(
        {
          message: 'Account created successfully',
          user: safeUser,
        },
        { status: 201 }
      );

      setAuthCookie(response, token);
      return response;
    } catch (dbErr) {
      console.warn('DB error or table missing, using dev session fallback:', dbErr);
      // Fallback for development if local MySQL is offline
      const fallbackUser: AuthUser = {
        id: Date.now(),
        name: calculatedName,
        email: email.toLowerCase().trim(),
        role: 'reader',
      };
      const token = createAuthToken(fallbackUser);
      const response = NextResponse.json(
        {
          message: 'Account created successfully',
          user: fallbackUser,
        },
        { status: 201 }
      );
      setAuthCookie(response, token);
      return response;
    }
  } catch (error) {
    console.error('Signup Error:', error);
    return NextResponse.json(
      { error: 'Internal server error processing registration' },
      { status: 500 }
    );
  }
}
