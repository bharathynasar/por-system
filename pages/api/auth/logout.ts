import type { NextApiRequest, NextApiResponse } from 'next';
import cookie from 'cookie';

/**
 * POST /api/auth/logout
 * Clear session and logout user
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Allow both GET and POST for logout
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Clear session cookie
  res.setHeader(
    'Set-Cookie',
    cookie.serialize('por_session', '', {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 0,
    })
  );

  // Redirect to login page
  return res.redirect(302, '/login');
}
