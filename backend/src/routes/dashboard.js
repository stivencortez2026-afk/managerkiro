import { PrismaClient } from '@prisma/client';
import { adminAuth } from '../middleware/auth.js';

const prisma = new PrismaClient();

export default async function dashboardRoutes(fastify) {
  fastify.addHook('preHandler', adminAuth);

  fastify.get('/api/dashboard/stats', async () => {
    const kiroKeys = await prisma.kiroKey.findMany();
    const clientKeys = await prisma.clientKey.findMany();

    const totalCreditsAvailable = kiroKeys
      .filter(k => k.status === 'active')
      .reduce((sum, k) => sum + (k.creditsTotal - k.creditsUsed), 0);

    const totalCreditsPool = kiroKeys.reduce((sum, k) => sum + k.creditsTotal, 0);
    const totalCreditsUsedKiro = kiroKeys.reduce((sum, k) => sum + k.creditsUsed, 0);

    const clientKeysActive = clientKeys.filter(k => k.status === 'active').length;
    const clientKeysBlocked = clientKeys.filter(k => k.status === 'blocked').length;
    const totalCreditsAllocated = clientKeys.reduce((sum, k) => sum + k.creditsLimit, 0);
    const totalCreditsConsumed = clientKeys.reduce((sum, k) => sum + k.creditsUsed, 0);

    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const requestsLast24h = await prisma.requestLog.count({
      where: { createdAt: { gte: last24h } },
    });

    // Requisições por dia (últimos 7 dias)
    const last7days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const recentLogs = await prisma.requestLog.findMany({
      where: { createdAt: { gte: last7days } },
      select: { createdAt: true },
    });

    const dailyRequests = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      dailyRequests[key] = 0;
    }
    for (const log of recentLogs) {
      const key = log.createdAt.toISOString().slice(0, 10);
      if (dailyRequests[key] !== undefined) dailyRequests[key]++;
    }

    // Requisições por client key
    const clientKeyStats = await Promise.all(
      clientKeys.map(async (ck) => {
        const requestCount = await prisma.requestLog.count({
          where: { clientKeyId: ck.id },
        });
        const requests24h = await prisma.requestLog.count({
          where: { clientKeyId: ck.id, createdAt: { gte: last24h } },
        });
        return {
          id: ck.id,
          label: ck.label,
          keyPrefix: ck.keyPrefix,
          status: ck.status,
          creditsLimit: ck.creditsLimit,
          creditsUsed: ck.creditsUsed,
          totalRequests: requestCount,
          requests24h,
          clientId: ck.clientId,
        };
      })
    );

    // Resolver nomes de clientes
    const clients = await prisma.client.findMany({ select: { id: true, name: true } });
    const clientMap = Object.fromEntries(clients.map(c => [c.id, c.name]));
    const clientKeyStatsWithNames = clientKeyStats.map(ck => ({
      ...ck,
      clientName: ck.clientId ? clientMap[ck.clientId] || 'Sem cliente' : 'Sem cliente',
    }));

    return {
      kiroKeys: {
        total: kiroKeys.length,
        active: kiroKeys.filter(k => k.status === 'active').length,
        totalCreditsPool,
        totalCreditsUsed: totalCreditsUsedKiro,
        totalCreditsAvailable,
      },
      clientKeys: {
        total: clientKeys.length,
        active: clientKeysActive,
        blocked: clientKeysBlocked,
        totalCreditsAllocated,
        totalCreditsConsumed,
      },
      requests: {
        last24h: requestsLast24h,
        daily: dailyRequests,
      },
      clientKeyStats: clientKeyStatsWithNames,
    };
  });
}
