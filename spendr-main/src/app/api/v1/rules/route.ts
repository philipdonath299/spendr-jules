import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const rules = await sql`SELECT * FROM category_rules WHERE user_id = ${userId} ORDER BY keyword ASC`;
  return NextResponse.json(rules);
}

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { keyword, category } = await request.json();
    await sql`
      INSERT INTO category_rules (user_id, keyword, category_name)
      VALUES (${userId}, ${keyword}, ${category})
      ON CONFLICT (user_id, keyword) DO UPDATE SET category_name = EXCLUDED.category_name
    `;
    return NextResponse.json({ message: 'Saved' });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await request.json();
    await sql`DELETE FROM category_rules WHERE id = ${id} AND user_id = ${userId}`;
    return NextResponse.json({ message: 'Deleted' });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
