import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const categories = await sql`SELECT * FROM categories WHERE user_id = ${userId} ORDER BY name ASC`;
  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, icon, bg_color } = await request.json();
    await sql`
      INSERT INTO categories (user_id, name, icon, bg_color)
      VALUES (${userId}, ${name}, ${icon}, ${bg_color})
      ON CONFLICT (user_id, name) DO UPDATE SET icon = EXCLUDED.icon, bg_color = EXCLUDED.bg_color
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
    await sql`DELETE FROM categories WHERE id = ${id} AND user_id = ${userId}`;
    return NextResponse.json({ message: 'Deleted' });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
