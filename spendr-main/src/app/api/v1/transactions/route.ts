import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { date, description, category, amount, flowType, expenseType, frequency, account_name } = body;

    // Basic validation
    if (!date || !description || !category || amount === undefined || !flowType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (isNaN(amount)) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    const finalAccountName = (account_name || 'Huvudkonto').toString().trim();

    await sql`
      INSERT INTO transactions (user_id, date, description, category, amount, flow_type, expense_type, frequency, account_name)
      VALUES (${userId}, ${date}, ${description}, ${category}, ${amount}, ${flowType}, ${expenseType || null}, ${frequency || 'one-time'}, ${finalAccountName})
    `;

    return NextResponse.json({ message: 'Transaction recorded successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error recording transaction:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const transactions = await sql`
      SELECT * FROM transactions 
      WHERE user_id = ${userId} 
      ORDER BY date DESC 
      LIMIT 100
    `;
    return NextResponse.json(transactions);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}
