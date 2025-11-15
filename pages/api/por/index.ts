import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { createPORSchema, porFilterSchema } from '@/lib/validations';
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
 * GET /api/por - List PORs with filters and pagination
 * POST /api/por - Create new POR
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = getSession(req);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      const query = porFilterSchema.parse({
        page: req.query.page || 1,
        limit: req.query.limit || 20,
        status: req.query.status,
        companyId: req.query.companyId,
        clientId: req.query.clientId,
        productId: req.query.productId,
        createdBy: req.query.createdBy,
        search: req.query.search,
      });

      const { page, limit, status, companyId, clientId, productId, createdBy, search } = query;
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

      if (status) where.status = status;
      if (companyId) where.companyId = companyId;
      if (clientId) where.clientId = clientId;
      if (productId) where.productId = productId;
      if (createdBy) where.createdBy = createdBy;

      if (search) {
        where.OR = [
          { notes: { contains: search, mode: 'insensitive' } },
          { company: { name: { contains: search, mode: 'insensitive' } } },
          { client: { name: { contains: search, mode: 'insensitive' } } },
          { product: { name: { contains: search, mode: 'insensitive' } } },
        ];
      }

      // Non-admin users only see their own PORs
      if (session.role !== 'Admin' && session.role !== 'Approver') {
        where.createdBy = session.userId;
      }

      const [pors, total] = await Promise.all([
        prisma.purchaseOrderRequest.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            company: { select: { id: true, name: true, code: true } },
            client: { select: { id: true, name: true, code: true } },
            product: { select: { id: true, name: true, sku: true } },
            rawMaterial: { select: { id: true, name: true, code: true } },
          },
        }),
        prisma.purchaseOrderRequest.count({ where }),
      ]);

      return res.status(200).json({
        data: pors,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error('Error fetching PORs:', error);
      return res.status(500).json({ error: 'Failed to fetch PORs' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = createPORSchema.parse(req.body);

      // Verify all referenced entities exist and are active
      const [company, client, product, rawMaterial] = await Promise.all([
        prisma.company.findUnique({ where: { id: body.companyId } }),
        prisma.client.findUnique({ where: { id: body.clientId } }),
        prisma.product.findUnique({ where: { id: body.productId } }),
        prisma.rawMaterial.findUnique({ where: { id: body.rawMaterialId } }),
      ]);

      if (!company || !company.isActive) {
        return res.status(400).json({ error: 'Invalid or inactive company' });
      }
      if (!client || !client.isActive || client.companyId !== body.companyId) {
        return res.status(400).json({ error: 'Invalid or inactive client' });
      }
      if (!product || !product.isActive || product.companyId !== body.companyId) {
        return res.status(400).json({ error: 'Invalid or inactive product' });
      }
      if (!rawMaterial || !rawMaterial.isActive || rawMaterial.productId !== body.productId) {
        return res.status(400).json({ error: 'Invalid or inactive raw material' });
      }

      // Create POR
      const por = await prisma.purchaseOrderRequest.create({
        data: {
          ...body,
          createdBy: session.userId,
          botStatus: 'pending',
        },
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
          action: 'CREATED',
          metadata: { status: por.status },
          porId: por.id,
        },
      });

      return res.status(201).json({ data: por });
    } catch (error) {
      console.error('Error creating POR:', error);
      return res.status(500).json({ error: 'Failed to create POR' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
