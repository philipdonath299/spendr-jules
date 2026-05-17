import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month');

  if (!month) {
    return NextResponse.json({ error: 'month parameter required' }, { status: 400 });
  }

  try {
    const goals = await sql`
      WITH RankedGoals AS (
        SELECT type, amount, ROW_NUMBER() OVER(PARTITION BY type ORDER BY month DESC) as rn
        FROM goals
        WHERE user_id = ${userId} AND month <= ${month}
      )
      SELECT type, amount FROM RankedGoals WHERE rn = 1
    `;
    const goalsMap: Record<string, number> = {};
    for (const g of goals as any[]) {
      goalsMap[g.type] = Number(g.amount);
    }
    return NextResponse.json(goalsMap);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { month, type, amount } = await request.json();

    if (!month || !type || amount === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await sql`
      INSERT INTO goals (user_id, month, type, amount)
      VALUES (${userId}, ${month}, ${type}, ${amount})
      ON CONFLICT (user_id, month, type) DO UPDATE SET amount = EXCLUDED.amount
    `;

    return NextResponse.json({ message: 'Goal saved' }, { status: 200 });
  } catch (error) {
    console.error('Save goal error:', error);
    return NextResponse.json({ error: 'Failed to save goal' }, { status: 500 });
  }
}
