import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { transactions, accountName } = await request.json();

    if (!transactions || !Array.isArray(transactions) || !accountName) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    let importedCount = 0;
    let skippedCount = 0;

    const rules = await sql`SELECT keyword, category_name FROM category_rules WHERE user_id = ${userId}`;

    for (const t of transactions) {
      const { date, description, amount, flowType } = t;
      
      // Auto-categorization logic
      let category = 'Övrigt';
      for (const rule of (rules as any[])) {
        if (description.toLowerCase().includes(rule.keyword.toLowerCase())) {
          category = rule.category_name;
          break;
        }
      }

      const existing = await sql`
        SELECT id FROM transactions 
        WHERE user_id = ${userId} 
          AND date = ${date} 
          AND description = ${description} 
          AND amount = ${amount}
          AND account_name = ${accountName}
      `;

      if ((existing as any[]).length === 0) {
        await sql`
          INSERT INTO transactions (user_id, date, description, category, amount, flow_type, account_name)
          VALUES (${userId}, ${date}, ${description}, ${category}, ${amount}, ${flowType || 'expense'}, ${accountName})
        `;
        importedCount++;
      } else {
        skippedCount++;
      }
    }

    return NextResponse.json({ importedCount, skippedCount });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json({ error: 'Failed to import' }, { status: 500 });
  }
}
