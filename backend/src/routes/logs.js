import { PrismaClient } from '@prisma/client';
import { adminAuth } from '../middleware/auth.js';

const prisma = new PrismaClient();

export default async function logsRoutes(fastify) {
  fastify.addHook('preHandler', adminAuth);

  fastify.get('/api/logs', async (request) => {
    const { page = 1, limit = 50, clientKeyId, startDate, endDate } = request.query;

    const where = {};
    if (clientKeyId) where.clientKeyId = clientKeyId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [logs, total] = await Promise.all([
      prisma.requestLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        include: {
          clientKey: { select: { label: true, keyPrefix: true } },
          kiroKey: { select: { label: true } },
        },
      }),
      prisma.requestLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  });
}
