import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function consumeCredit(clientKeyId, kiroKeyId) {
  const [clientKey] = await prisma.$transaction([
    prisma.clientKey.update({
      where: { id: clientKeyId },
      data: { creditsUsed: { increment: 1 } },
    }),
    prisma.kiroKey.update({
      where: { id: kiroKeyId },
      data: {
        creditsUsed: { increment: 1 },
        lastUsedAt: new Date(),
      },
    }),
  ]);

  if (clientKey.creditsUsed >= clientKey.creditsLimit) {
    await prisma.clientKey.update({
      where: { id: clientKeyId },
      data: { status: 'blocked' },
    });
  }

  return clientKey;
}

export async function checkCredits(clientKeyId) {
  const clientKey = await prisma.clientKey.findUnique({
    where: { id: clientKeyId },
  });

  if (!clientKey) return { valid: false, reason: 'key_not_found' };
  if (clientKey.status !== 'active') return { valid: false, reason: `key_${clientKey.status}` };
  if (clientKey.creditsUsed >= clientKey.creditsLimit) return { valid: false, reason: 'credits_exhausted' };
  if (clientKey.expiresAt && clientKey.expiresAt < new Date()) return { valid: false, reason: 'key_expired' };

  return {
    valid: true,
    clientKey,
    remaining: clientKey.creditsLimit - clientKey.creditsUsed,
  };
}
