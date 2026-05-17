import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';

function hashPassword(password: string) {
  return createHash('sha256').update(password).digest('hex');
}

export async function POST(request: NextRequest) {
  console.log('Signup POST request received');
  try {
    const { username, password } = await request.json();
    console.log('Signup data parsed for user:', username);

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    const hashedPassword = hashPassword(password);
    console.log('Password hashed');

    // Check if user exists
    const existing = await sql`SELECT id FROM users WHERE username = ${username}`;
    console.log('User existence check done');
    if ((existing as any[]).length > 0) {
      return NextResponse.json({ error: 'Username already exists' }, { status: 400 });
    }

    // Create user
    console.log('Creating user in DB...');
    const result = await sql`
      INSERT INTO users (username, password_hash)
      VALUES (${username}, ${hashedPassword})
      RETURNING id
    `;
    console.log('User created, ID:', (result as any[])[0]?.id);
    
    const userId = (result as any[])[0].id;

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('spendr_session', `uid:${userId}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Serverfel: ' + (error as Error).message }, { status: 500 });
  }
}
