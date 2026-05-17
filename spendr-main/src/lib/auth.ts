import { cookies } from 'next/headers';
import { sql } from '@/lib/db';
import { NextRequest } from 'next/server';

/**
 * Retrieves the current user ID from the session cookie.
 * Returns null if the user is not authenticated.
 */
export async function getUserId(): Promise<number | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get('spendr_session');
  
  if (!session || !session.value) {
    return null;
  }

  // Expecting format "uid:ID"
  if (session.value.startsWith('uid:')) {
    const id = parseInt(session.value.split(':')[1]);
    return isNaN(id) ? null : id;
  }

  return null;
}

/**
 * Resolves a User ID from either a session cookie or an x-api-key header.
 * Useful for both web and Shortcut/API access.
 */
export async function resolveUserId(request: NextRequest): Promise<number | null> {
  // 1. Try session cookie first (Web)
  const userId = await getUserId();
  if (userId) return userId;

  // 2. Try x-api-key header (Shortcuts/API)
  const apiKey = request.headers.get('x-api-key');
  if (apiKey) {
    const users = await sql`SELECT id FROM users WHERE api_key = ${apiKey}`;
    if ((users as any[]).length > 0) {
      return (users as any[])[0].id;
    }
  }

  return null;
}
