import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUserId } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { api_key } = await request.json();
    if (!api_key) return NextResponse.json({ error: 'Missing key' }, { status: 400 });

    await sql`UPDATE users SET api_key = ${api_key} WHERE id = ${userId}`;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Serverfel' }, { status: 500 });
  }
}
