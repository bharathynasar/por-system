import type { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';

const SECRET = process.env.SESSION_SECRET || 'dev-secret-key-change-in-production';

function sign(value: string): string {
  return crypto.createHmac('sha256', SECRET).update(value).digest('hex');
}

/**
 * GET /api/me
 * Get current user session information
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sessionCookie = req.cookies.por_session;

  if (!sessionCookie) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Verify session
  const [value, sig] = sessionCookie.split('.');
  if (!value || !sig || sign(value) !== sig) {
    return res.status(401).json({ error: 'Invalid session' });
  }

  try {
    const session = JSON.parse(Buffer.from(value, 'base64url').toString());
    return res.status(200).json({
      username: session.username,
      name: session.name,
      role: session.role,
      userId: session.userId,
    });
  } catch {
    return res.status(401).json({ error: 'Invalid session' });
  }
}
