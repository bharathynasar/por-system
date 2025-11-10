import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/products/[id]/raw-materials
 * Get all active raw materials for a product
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const rawMaterials = await prisma.rawMaterial.findMany({
      where: {
        productId: id,
        isActive: true,
      },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        code: true,
        isActive: true,
      },
    });

    return res.status(200).json({ data: rawMaterials });
  } catch (error) {
    console.error('Error fetching raw materials:', error);
    return res.status(500).json({ error: 'Failed to fetch raw materials' });
  }
}
