import { cookies } from 'next/headers';
import crypto from 'crypto';
import type { Role } from './auth';

const COOKIE_NAME = 'por_session';
const SECRET = process.env.SESSION_SECRET || 'dev-secret-key-change-in-production';

if (!process.env.SESSION_SECRET) {
  console.warn('⚠️  SESSION_SECRET not set, using default (insecure for production)');
}

export type Session = {
  username: string;
  role: Role;
  name: string;
  userId: string;
};

/**
 * Sign a value with HMAC SHA256
 */
function sign(value: string): string {
  return crypto.createHmac('sha256', SECRET).update(value).digest('hex');
}

/**
 * Create a signed session cookie value
 */
export function createSessionCookie(session: Session): string {
  const value = Buffer.from(JSON.stringify(session)).toString('base64url');
  const sig = sign(value);
  return `${value}.${sig}`;
}

/**
 * Read and verify the session from cookies
 * @returns Session object or null if invalid/missing
 */
export function readSession(): Session | null {
  const cookieStore = cookies();
  const c = cookieStore.get(COOKIE_NAME)?.value;
  
  if (!c) return null;

  const [value, sig] = c.split('.');
  if (!value || !sig || sign(value) !== sig) {
    return null;
  }

  try {
    const session = JSON.parse(Buffer.from(value, 'base64url').toString()) as Session;
    return session;
  } catch {
    return null;
  }
}

/**
 * Set session cookie
 */
export function setSession(session: Session): void {
  const cookie = createSessionCookie(session);
  const cookieStore = cookies();
  
  cookieStore.set(COOKIE_NAME, cookie, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  });
}

/**
 * Clear session cookie
 */
export function clearSession(): void {
  const cookieStore = cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
}

/**
 * Get current session or throw error
 * Use this in server components/actions that require authentication
 */
export function requireSession(): Session {
  const session = readSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

/**
 * Migration Note: When moving to Azure AD
 * 
 * Replace this session management with:
 * - NextAuth.js getServerSession()
 * - Or iron-session with Azure AD tokens
 * - Keep the same Session interface structure
 * - Update requireSession() to use NextAuth's session retrieval
 * 
 * Example with NextAuth:
 * 
 * import { getServerSession } from "next-auth";
 * import { authOptions } from "./auth";
 * 
 * export async function requireSession() {
 *   const session = await getServerSession(authOptions);
 *   if (!session) throw new Error('Unauthorized');
 *   return {
 *     username: session.user.email,
 *     role: session.user.role,
 *     name: session.user.name,
 *     userId: session.user.id,
 *   };
 * }
 */
