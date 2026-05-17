import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql } from '@/lib/db';
import { createHash } from 'node:crypto';

function hashPassword(password: string) {
  return createHash('sha256').update(password).digest('hex');
}

export async function POST(request: NextRequest) {
  console.log('Login POST request received');
  try {
    const { username, password } = await request.json();
    console.log('Login data parsed for user:', username);

    if (!username || !password) {
      // Legacy support for single-password login if we want, 
      // but let's stick to the new multi-user flow.
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    const hashedPassword = hashPassword(password);
    console.log('Password hashed');

    // Find user
    console.log('Finding user in DB...');
    const users = await sql`
      SELECT id, password_hash FROM users WHERE username = ${username}
    `;
    console.log('DB query done, users found:', (users as any[]).length);
    
    const user = (users as any[])[0];

    if (user && user.password_hash === hashedPassword) {
      // Set session cookie
      const cookieStore = await cookies();
      cookieStore.set('spendr_session', `uid:${user.id}`, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: '/',
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Fel användarnamn eller lösenord' }, { status: 401 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Serverfel: ' + (error as Error).message }, { status: 500 });
  }
}
