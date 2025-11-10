import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { createCommentSchema } from '@/lib/validations';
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
 * POST /api/por/[id]/comments - Add comment to POR
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = getSession(req);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'POR ID is required' });
    }

    const body = createCommentSchema.parse(req.body);

    // Verify POR exists
    const por = await prisma.purchaseOrderRequest.findUnique({
      where: { id },
    });

    if (!por) {
      return res.status(404).json({ error: 'POR not found' });
    }

    // Create comment
    const comment = await prisma.pORComment.create({
      data: {
        porId: id,
        userId: session.userId,
        text: body.text,
      },
      include: {
        user: {
          select: { id: true, username: true, name: true, role: true },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        entityType: 'PORComment',
        entityId: comment.id,
        action: 'COMMENT_ADDED',
        metadata: { porId: id },
        porId: id,
      },
    });

    return res.status(201).json({ data: comment });
  } catch (error) {
    console.error('Error creating comment:', error);
    return res.status(500).json({ error: 'Failed to create comment' });
  }
}
