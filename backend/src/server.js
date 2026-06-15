import { fileURLToPath } from 'url';
import path from 'path';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import rateLimit from '@fastify/rate-limit';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import config from './config.js';
import authRoutes from './routes/auth.js';
import kiroKeysRoutes from './routes/kiro-keys.js';
import clientKeysRoutes from './routes/client-keys.js';
import dashboardRoutes from './routes/dashboard.js';
import logsRoutes from './routes/logs.js';
import clientsRoutes from './routes/clients.js';
import clientAuthRoutes from './routes/client-auth.js';
import anthropicProxy from './proxy/anthropic.js';
import publicUsageRoutes from './routes/public-usage.js';
import { startExpirationJob } from './services/expiration.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const fastify = Fastify({ logger: true });

await fastify.register(cors, {
  origin: config.corsOrigin,
  credentials: true,
});

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

await fastify.register(authRoutes);
await fastify.register(kiroKeysRoutes);
await fastify.register(clientKeysRoutes);
await fastify.register(dashboardRoutes);
await fastify.register(logsRoutes);
await fastify.register(clientsRoutes);
await fastify.register(clientAuthRoutes);
await fastify.register(anthropicProxy);
await fastify.register(publicUsageRoutes);

fastify.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

const publicDir = path.join(__dirname, '..', 'public');
await fastify.register(fastifyStatic, {
  root: publicDir,
  prefix: '/',
  wildcard: false,
});

fastify.setNotFoundHandler(async (request, reply) => {
  if (request.url.startsWith('/api') || request.url.startsWith('/v1')) {
    return reply.code(404).send({ error: 'Not found' });
  }
  return reply.sendFile('index.html');
});

async function seedAdmin() {
  const existing = await prisma.admin.findUnique({ where: { username: 'admin' } });
  if (!existing) {
    const passwordHash = await bcrypt.hash(config.adminPassword, 12);
    await prisma.admin.create({
      data: { username: 'admin', passwordHash },
    });
    fastify.log.info('Admin criado com username: admin');
  }
}

try {
  await seedAdmin();
  startExpirationJob(fastify);
  await fastify.listen({ port: config.port, host: '0.0.0.0' });
  fastify.log.info(`Server rodando em http://0.0.0.0:${config.port}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
