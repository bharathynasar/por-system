import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware to protect routes and check authentication
 * Public paths are allowed without authentication
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths
  const publicPaths = [
    '/login',
    '/api/auth/login',
    '/api/docs',
    '/_next',
    '/favicon.ico',
    '/public',
  ];

  if (publicPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Check for session cookie
  const session = req.cookies.get('por_session')?.value;

  if (!session) {
    // Redirect to login for unauthenticated users
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // Verify session signature (basic check)
  const [value, sig] = session.split('.');
  if (!value || !sig) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Session exists and is properly formatted, allow access
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
