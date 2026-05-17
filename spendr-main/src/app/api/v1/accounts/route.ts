import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');

    const accounts = await sql`
      SELECT 
        a.id,
        a.name,
        a.initial_balance,
        (COALESCE(a.initial_balance, 0) + COALESCE(SUM(CASE WHEN t.flow_type = 'income' THEN t.amount ELSE -t.amount END), 0)) as current_balance
      FROM accounts a
      LEFT JOIN transactions t ON (TRIM(a.name) = TRIM(t.account_name) AND t.user_id = ${userId})
      WHERE a.user_id = ${userId}
      GROUP BY a.id, a.name, a.initial_balance
      ORDER BY a.name ASC
    `;
    
    if (format === 'list') {
      return NextResponse.json((accounts as any[]).map(a => a.name));
    }

    return NextResponse.json(accounts);
  } catch (error) {
    return NextResponse.json({ error: 'Kunde inte hämta konton' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, initial_balance } = await request.json();
    
    await sql`
      INSERT INTO accounts (user_id, name, initial_balance)
      VALUES (${userId}, ${name}, ${initial_balance || 0})
      ON CONFLICT (user_id, name) DO UPDATE SET initial_balance = ${initial_balance || 0}
    `;
    
    return NextResponse.json({ message: 'Konto sparat' });
  } catch (error) {
    console.error('Save account error:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    await sql`DELETE FROM accounts WHERE id = ${id} AND user_id = ${userId}`;
    return NextResponse.json({ message: 'Konto raderat' });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id, name, initial_balance } = await request.json();
    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    // Get old name first to update transactions if name changed
    const oldAccount = await sql`SELECT name FROM accounts WHERE id = ${id} AND user_id = ${userId}`;
    if (oldAccount.length === 0) return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    
    const oldName = oldAccount[0].name;

    await sql`
      UPDATE accounts 
      SET name = ${name}, initial_balance = ${initial_balance} 
      WHERE id = ${id} AND user_id = ${userId}
    `;

    // Update transactions if name changed
    if (name !== oldName) {
      await sql`
        UPDATE transactions 
        SET account_name = ${name} 
        WHERE user_id = ${userId} AND account_name = ${oldName}
      `;
    }

    return NextResponse.json({ message: 'Konto uppdaterat' });
  } catch (error) {
    console.error('Update account error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
