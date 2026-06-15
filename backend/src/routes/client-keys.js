import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { adminAuth } from '../middleware/auth.js';

const prisma = new PrismaClient();

function generateClientKey() {
  const raw = crypto.randomBytes(32).toString('hex');
  return `sk-clad-${raw}`;
}

function generatePublicToken() {
  return crypto.randomBytes(16).toString('hex');
}

export default async function clientKeysRoutes(fastify) {
  fastify.addHook('preHandler', adminAuth);

  fastify.get('/api/client-keys', async () => {
    const keys = await prisma.clientKey.findMany({ orderBy: { createdAt: 'desc' } });
    return keys.map(k => ({ ...k, keyHash: undefined }));
  });

  fastify.post('/api/client-keys', async (request, reply) => {
    const { label, creditsLimit } = request.body || {};

    if (!label) {
      return reply.status(400).send({ error: 'label (nome) obrigatório' });
    }

    const plainKey = generateClientKey();
    const keyPrefix = plainKey.slice(0, 12);
    const keyHash = crypto.createHash('sha256').update(plainKey).digest('hex');
    const publicToken = generatePublicToken();

    const created = await prisma.clientKey.create({
      data: {
        label,
        keyHash,
        keyPrefix,
        publicToken,
        creditsLimit: creditsLimit ? Number(creditsLimit) : 1000,
        creditsUsed: 0,
        status: 'active',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    const baseUrl = request.headers.origin || `http://${request.headers.host}`;
    const publicLink = `${baseUrl}/uso/${publicToken}`;

    return {
      id: created.id,
      label: created.label,
      key: plainKey,
      keyPrefix,
      creditsLimit: created.creditsLimit,
      status: created.status,
      publicToken,
      publicLink,
      _notice: 'Salve esta key agora. Ela não será exibida novamente.',
    };
  });

  fastify.put('/api/client-keys/:id', async (request, reply) => {
    const { id } = request.params;
    const { label, status, creditsLimit, expiresAt } = request.body || {};

    const data = {};
    if (label !== undefined) data.label = label;
    if (status !== undefined) data.status = status;
    if (creditsLimit !== undefined) data.creditsLimit = Number(creditsLimit);
    if (expiresAt !== undefined) data.expiresAt = expiresAt ? new Date(expiresAt) : null;

    try {
      const updated = await prisma.clientKey.update({ where: { id }, data });
      return { ...updated, keyHash: undefined };
    } catch {
      return reply.status(404).send({ error: 'Client key não encontrada' });
    }
  });

  fastify.post('/api/client-keys/:id/reset', async (request, reply) => {
    try {
      const updated = await prisma.clientKey.update({
        where: { id: request.params.id },
        data: { creditsUsed: 0, status: 'active' },
      });
      return { ...updated, keyHash: undefined };
    } catch {
      return reply.status(404).send({ error: 'Client key não encontrada' });
    }
  });

  fastify.delete('/api/client-keys/:id', async (request, reply) => {
    try {
      await prisma.clientKey.delete({ where: { id: request.params.id } });
      return { success: true };
    } catch {
      return reply.status(404).send({ error: 'Client key não encontrada' });
    }
  });
}
