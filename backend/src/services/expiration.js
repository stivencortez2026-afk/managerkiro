import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function expireKeys() {
  const now = new Date();
  const result = await prisma.clientKey.updateMany({
    where: {
      status: 'active',
      expiresAt: { lte: now },
    },
    data: { status: 'expired' },
  });
  return result.count;
}

export function startExpirationJob(fastify, intervalMs = 60_000) {
  const run = async () => {
    const count = await expireKeys();
    if (count > 0) {
      fastify.log.info(`${count} client key(s) expirada(s) automaticamente`);
    }
  };

  run();
  const timer = setInterval(run, intervalMs);
  fastify.addHook('onClose', () => clearInterval(timer));
}
