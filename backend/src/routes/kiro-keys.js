import { PrismaClient } from '@prisma/client';
import { encrypt, decrypt } from '../services/encryption.js';
import { adminAuth } from '../middleware/auth.js';

const prisma = new PrismaClient();

export default async function kiroKeysRoutes(fastify) {
  fastify.addHook('preHandler', adminAuth);

  fastify.get('/api/kiro-keys', async () => {
    const keys = await prisma.kiroKey.findMany({ orderBy: { createdAt: 'desc' } });
    return keys.map(k => ({
      ...k,
      encryptedKey: undefined,
      keyPreview: k.keyPrefix + '...',
    }));
  });

  fastify.post('/api/kiro-keys', async (request, reply) => {
    const { label, apiKey, creditsTotal } = request.body || {};

    if (!label || !apiKey || !creditsTotal) {
      return reply.status(400).send({ error: 'label, apiKey e creditsTotal obrigatórios' });
    }

    const keyPrefix = apiKey.slice(0, 10);
    const encryptedKey = encrypt(apiKey);

    const created = await prisma.kiroKey.create({
      data: { label, encryptedKey, keyPrefix, creditsTotal: Number(creditsTotal), creditsUsed: 0, status: 'active' },
    });

    return { id: created.id, label: created.label, keyPrefix, creditsTotal: created.creditsTotal, status: created.status };
  });

  fastify.put('/api/kiro-keys/:id', async (request, reply) => {
    const { id } = request.params;
    const { label, status, creditsTotal, creditsUsed } = request.body || {};

    const data = {};
    if (label !== undefined) data.label = label;
    if (status !== undefined) data.status = status;
    if (creditsTotal !== undefined) data.creditsTotal = Number(creditsTotal);
    if (creditsUsed !== undefined) data.creditsUsed = Number(creditsUsed);

    try {
      const updated = await prisma.kiroKey.update({ where: { id }, data });
      return { ...updated, encryptedKey: undefined };
    } catch {
      return reply.status(404).send({ error: 'Kiro key não encontrada' });
    }
  });

  fastify.delete('/api/kiro-keys/:id', async (request, reply) => {
    try {
      await prisma.kiroKey.delete({ where: { id: request.params.id } });
      return { success: true };
    } catch {
      return reply.status(404).send({ error: 'Kiro key não encontrada' });
    }
  });
}
