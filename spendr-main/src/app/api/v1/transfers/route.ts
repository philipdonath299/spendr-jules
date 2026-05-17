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
    const { fromAccount, toAccount, amount, date, description } = await request.json();

    if (!fromAccount || !toAccount || !amount || !date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const finalDescription = description || `Överföring: ${fromAccount} ➔ ${toAccount}`;

    // Use a transaction if your library supports it, or just run both.
    // For simplicity with the current `sql` helper:
    
    // 1. Withdrawal from source
    await sql`
      INSERT INTO transactions (user_id, date, description, category, amount, flow_type, account_name)
      VALUES (${userId}, ${date}, ${finalDescription}, 'Transfer', ${amount}, 'expense', ${fromAccount})
    `;

    // 2. Deposit into destination
    await sql`
      INSERT INTO transactions (user_id, date, description, category, amount, flow_type, account_name)
      VALUES (${userId}, ${date}, ${finalDescription}, 'Transfer', ${amount}, 'income', ${toAccount})
    `;

    return NextResponse.json({ message: 'Transfer successful' }, { status: 201 });
  } catch (error) {
    console.error('Error recording transfer:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
