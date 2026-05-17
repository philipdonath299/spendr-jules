import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// DELETE /api/v1/transactions/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await resolveUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    
    // Get the transaction to check if it's a transfer
    const tRes = await sql`SELECT * FROM transactions WHERE id = ${id} AND user_id = ${userId}`;
    const t = (tRes as any[])[0];

    if (t && t.category === 'Transfer') {
      // Delete both sides of the transfer (matching date, amount, and description)
      await sql`
        DELETE FROM transactions 
        WHERE user_id = ${userId} 
          AND category = 'Transfer' 
          AND description = ${t.description} 
          AND date = ${t.date} 
          AND ABS(amount) = ABS(${t.amount})
      `;
    } else {
      // Normal delete
      await sql`DELETE FROM transactions WHERE id = ${id} AND user_id = ${userId}`;
    }
    
    return NextResponse.json({ message: 'Deleted' }, { status: 200 });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
