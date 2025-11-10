import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyCredentials } from '@/lib/auth';
import { createSessionCookie } from '@/lib/session';
import { loginSchema } from '@/lib/validations';
import { prisma } from '@/lib/prisma';
import cookie from 'cookie';

/**
 * POST /api/auth/login
 * Authenticate user with dummy credentials
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Validate request body
    const body = loginSchema.parse(req.body);
    const { username, password } = body;

    // Verify credentials
    const user = verifyCredentials(username, password);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Get actual user ID from database
    const dbUser = await prisma.user.findUnique({
      where: { username: user.username },
    });

    if (!dbUser) {
      return res.status(401).json({ error: 'User not found in database' });
    }

    // Create session cookie
    const sessionCookie = createSessionCookie({
      username: user.username,
      role: user.role,
      name: user.name,
      userId: dbUser.id, // Use actual database ID
    });

    // Set cookie
    res.setHeader(
      'Set-Cookie',
      cookie.serialize('por_session', sessionCookie, {
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 8, // 8 hours
      })
    );

    return res.status(200).json({
      username: user.username,
      name: user.name,
      role: user.role,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(400).json({ error: 'Invalid request' });
  }
}
