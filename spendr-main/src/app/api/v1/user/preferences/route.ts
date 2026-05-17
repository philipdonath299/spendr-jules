import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { language, currency } = await request.json();
    
    if (language) {
      await sql`UPDATE users SET language = ${language} WHERE id = ${userId}`;
    }
    if (currency) {
      await sql`UPDATE users SET currency = ${currency} WHERE id = ${userId}`;
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
