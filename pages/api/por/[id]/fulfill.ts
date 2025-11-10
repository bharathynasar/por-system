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
 * POST /api/por/[id]/fulfill - Fulfill POR (Admin only)
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = getSession(req);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Only Admin can fulfill
  if (session.role !== 'Admin') {
    return res.status(403).json({ error: 'Forbidden: Requires Admin role' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'POR ID is required' });
    }

    const por = await prisma.purchaseOrderRequest.findUnique({
      where: { id },
    });

    if (!por) {
      return res.status(404).json({ error: 'POR not found' });
    }

    // Check if POR is in Approved status
    if (por.status !== 'Approved') {
      return res.status(400).json({ error: 'Only approved PORs can be fulfilled' });
    }

    // Update POR status
    const updatedPor = await prisma.purchaseOrderRequest.update({
      where: { id },
      data: { status: 'Fulfilled' },
      include: {
        company: true,
        client: true,
        product: true,
        rawMaterial: true,
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        entityType: 'PurchaseOrderRequest',
        entityId: por.id,
        action: 'FULFILLED',
        metadata: { previousStatus: 'Approved', newStatus: 'Fulfilled' },
        porId: por.id,
      },
    });

    return res.status(200).json({ data: updatedPor });
  } catch (error) {
    console.error('Error fulfilling POR:', error);
    return res.status(500).json({ error: 'Failed to fulfill POR' });
  }
}
