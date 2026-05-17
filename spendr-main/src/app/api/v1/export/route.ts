import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const transactions = await sql`
      SELECT date, description, category, amount, flow_type, account_name 
      FROM transactions 
      WHERE user_id = ${userId} 
      ORDER BY date DESC
    `;

    // Convert to CSV
    const header = 'Date,Description,Category,Amount,Type,Account\n';
    const rows = (transactions as any[]).map(t => {
      const date = new Date(t.date).toISOString().split('T')[0];
      const desc = `"${t.description.replace(/"/g, '""')}"`;
      const cat = `"${t.category.replace(/"/g, '""')}"`;
      return `${date},${desc},${cat},${t.amount},${t.flow_type},${t.account_name}`;
    }).join('\n');

    const csv = header + rows;

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename=spendr_export.csv',
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 });
  }
}
