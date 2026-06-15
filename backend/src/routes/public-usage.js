import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function publicUsageRoutes(fastify) {
  fastify.get('/api/public/usage/:token', async (request, reply) => {
    const { token } = request.params;

    const clientKey = await prisma.clientKey.findUnique({
      where: { publicToken: token },
    });

    if (!clientKey) {
      return reply.status(404).send({ error: 'Link inválido' });
    }

    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const totalRequests = await prisma.requestLog.count({
      where: { clientKeyId: clientKey.id },
    });

    const requests24h = await prisma.requestLog.count({
      where: { clientKeyId: clientKey.id, createdAt: { gte: last24h } },
    });

    const recentLogs = await prisma.requestLog.findMany({
      where: { clientKeyId: clientKey.id, createdAt: { gte: last7days } },
      select: { createdAt: true, tokensInput: true, tokensOutput: true },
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

    const totalTokensInput = recentLogs.reduce((sum, l) => sum + (l.tokensInput || 0), 0);
    const totalTokensOutput = recentLogs.reduce((sum, l) => sum + (l.tokensOutput || 0), 0);

    return {
      label: clientKey.label,
      status: clientKey.status,
      creditsLimit: clientKey.creditsLimit,
      creditsUsed: clientKey.creditsUsed,
      creditsRemaining: clientKey.creditsLimit - clientKey.creditsUsed,
      expiresAt: clientKey.expiresAt,
      createdAt: clientKey.createdAt,
      totalRequests,
      requests24h,
      dailyRequests,
      tokens: {
        input: totalTokensInput,
        output: totalTokensOutput,
        total: totalTokensInput + totalTokensOutput,
      },
    };
  });
}
