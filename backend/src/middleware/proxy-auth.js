import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function proxyAuth(request, reply) {
  const apiKey = request.headers['x-api-key'] || request.headers['authorization']?.replace('Bearer ', '');

  if (!apiKey) {
    return reply.status(401).send({ error: { type: 'authentication_error', message: 'API key não fornecida' } });
  }

  const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');

  const clientKey = await prisma.clientKey.findUnique({ where: { keyHash } });

  if (!clientKey) {
    return reply.status(401).send({ error: { type: 'authentication_error', message: 'API key inválida' } });
  }

  if (clientKey.status !== 'active') {
    return reply.status(403).send({ error: { type: 'permission_error', message: `API key ${clientKey.status}` } });
  }

  if (clientKey.expiresAt && new Date(clientKey.expiresAt) < new Date()) {
    await prisma.clientKey.update({ where: { id: clientKey.id }, data: { status: 'expired' } });
    return reply.status(403).send({ error: { type: 'permission_error', message: 'API key expirada' } });
  }

  if (clientKey.creditsUsed >= clientKey.creditsLimit) {
    await prisma.clientKey.update({ where: { id: clientKey.id }, data: { status: 'blocked' } });
    return reply.status(403).send({ error: { type: 'permission_error', message: 'Créditos esgotados' } });
  }

  request.clientKey = clientKey;
}
