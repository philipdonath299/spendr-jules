import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { resolveUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const userId = await resolveUserId(request);
  if (!userId) return new NextResponse('Unauthorized', { status: 401 });
  
  try {
    const categories = await sql`SELECT name FROM categories WHERE user_id = ${userId} ORDER BY name ASC`;
    const names = (categories as any[]).map(c => c.name).join('\n');
    
    return new NextResponse(names, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  } catch (e) {
    return new NextResponse('Error', { status: 500 });
  }
}
