import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

const SECRET = process.env.SESSION_SECRET || 'dev-secret-key-change-in-production';

function sign(value: string): string {
  return crypto.createHmac('sha256', SECRET).update(value).digest('hex');
}

function getSession(req: NextApiRequest) {
  const sessionCookie = req.cookies.por_session;
  if (!sessionCookie) return null;

  const [value, sig] = sessionCookie.split('.');
  if (!value || !sig || sign(value) !== sig) return null;

  try {
    return JSON.parse(Buffer.from(value, 'base64url').toString());
  } catch {
    return null;
  }
}

/**
 * GET /api/por/[id] - Get POR details
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = getSession(req);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'POR ID is required' });
    }

    const por = await prisma.purchaseOrderRequest.findUnique({
      where: { id },
      include: {
        company: true,
        client: true,
        product: true,
        rawMaterial: true,
        attachments: {
          orderBy: { createdAt: 'desc' },
        },
        comments: {
          include: {
            user: {
              select: { id: true, username: true, name: true, role: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        auditLogs: {
          include: {
            actor: {
              select: { id: true, username: true, name: true, role: true },
            },
          },
          orderBy: { timestamp: 'asc' },
        },
      },
    });

    if (!por) {
      return res.status(404).json({ error: 'POR not found' });
    }

    // Check access: non-admin/approver can only see their own PORs
    if (
      session.role !== 'Admin' &&
      session.role !== 'Approver' &&
      por.createdBy !== session.userId
    ) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    return res.status(200).json({ data: por });
  } catch (error) {
    console.error('Error fetching POR:', error);
    return res.status(500).json({ error: 'Failed to fetch POR' });
  }
}
