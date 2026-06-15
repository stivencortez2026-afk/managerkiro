import { PrismaClient } from '@prisma/client';
import { proxyAuth } from '../middleware/proxy-auth.js';
import { getNextKiroKey } from '../services/rotation.js';
import { consumeCredit } from '../services/credit.js';
import { decrypt } from '../services/encryption.js';

const prisma = new PrismaClient();
const ANTHROPIC_BASE = 'https://api.anthropic.com';

export default async function anthropicProxy(fastify) {
  fastify.addHook('preHandler', proxyAuth);

  fastify.post('/v1/messages', async (request, reply) => {
    return handleProxy(request, reply, '/v1/messages');
  });

  fastify.post('/v1/complete', async (request, reply) => {
    return handleProxy(request, reply, '/v1/complete');
  });
}

async function handleProxy(request, reply, path) {
  const clientKey = request.clientKey;
  const startTime = Date.now();

  const kiroKey = await getNextKiroKey();
  if (!kiroKey) {
    return reply.status(503).send({
      error: { type: 'overloaded_error', message: 'Nenhuma API key Kiro disponível' },
    });
  }

  const realApiKey = decrypt(kiroKey.encryptedKey);

  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': realApiKey,
    'anthropic-version': request.headers['anthropic-version'] || '2023-06-01',
  };

  if (request.headers['anthropic-beta']) {
    headers['anthropic-beta'] = request.headers['anthropic-beta'];
  }

  let response;
  try {
    response = await fetch(`${ANTHROPIC_BASE}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(request.body),
    });
  } catch (err) {
    await logRequest(clientKey.id, kiroKey.id, request.body?.model, path, 502, 0, 0, Date.now() - startTime);
    return reply.status(502).send({
      error: { type: 'api_error', message: 'Erro ao conectar com Anthropic' },
    });
  }

  const statusCode = response.status;

  if (statusCode === 429 || statusCode === 529) {
    await logRequest(clientKey.id, kiroKey.id, request.body?.model, path, statusCode, 0, 0, Date.now() - startTime);
    const retryKey = await getNextKiroKey(kiroKey.id);
    if (retryKey) {
      const retryApiKey = decrypt(retryKey.encryptedKey);
      headers['x-api-key'] = retryApiKey;
      try {
        response = await fetch(`${ANTHROPIC_BASE}${path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(request.body),
        });
      } catch {
        return reply.status(502).send({
          error: { type: 'api_error', message: 'Erro ao conectar com Anthropic (retry)' },
        });
      }
    }
  }

  if (statusCode === 401 || statusCode === 403) {
    await prisma.kiroKey.update({ where: { id: kiroKey.id }, data: { status: 'exhausted' } });
  }

  const responseBody = await response.json().catch(() => ({}));
  const tokensInput = responseBody.usage?.input_tokens || 0;
  const tokensOutput = responseBody.usage?.output_tokens || 0;
  const duration = Date.now() - startTime;

  if (response.status >= 200 && response.status < 300) {
    await consumeCredit(clientKey.id, kiroKey.id);
  }

  await logRequest(clientKey.id, kiroKey.id, request.body?.model, path, response.status, tokensInput, tokensOutput, duration);

  await prisma.kiroKey.update({
    where: { id: kiroKey.id },
    data: { lastUsedAt: new Date() },
  });

  reply.status(response.status);
  return responseBody;
}

async function logRequest(clientKeyId, kiroKeyId, model, endpoint, statusCode, tokensInput, tokensOutput, durationMs) {
  await prisma.requestLog.create({
    data: {
      clientKeyId,
      kiroKeyId,
      model: model || 'unknown',
      endpoint,
      statusCode,
      tokensInput,
      tokensOutput,
      durationMs,
    },
  });
}
