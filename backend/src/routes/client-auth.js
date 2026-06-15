import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '../config.js';

const prisma = new PrismaClient();

export default async function clientAuthRoutes(fastify) {
  fastify.post('/api/client/login', async (request, reply) => {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.status(400).send({ error: 'Email e password são obrigatórios' });
    }

    const client = await prisma.client.findUnique({ where: { email } });

    if (!client) {
      return reply.status(401).send({ error: 'Credenciais inválidas' });
    }

    if (client.status !== 'active') {
      return reply.status(403).send({ error: 'Conta suspensa' });
    }

    const valid = await bcrypt.compare(password, client.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      { id: client.id, email: client.email, role: 'client' },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    return { token, client: { id: client.id, name: client.name, email: client.email } };
  });

  // Middleware para rotas do cliente
  const authenticateClient = async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Token não fornecido' });
    }

    try {
      const decoded = jwt.verify(authHeader.slice(7), config.jwtSecret);
      if (decoded.role !== 'client') {
        return reply.status(403).send({ error: 'Acesso negado' });
      }
      request.clientUser = decoded;
    } catch {
      return reply.status(401).send({ error: 'Token inválido' });
    }
  };

  // Painel do cliente - ver suas keys e consumo
  fastify.get('/api/client/me', { preHandler: authenticateClient }, async (request) => {
    const client = await prisma.client.findUnique({
      where: { id: request.clientUser.id },
      select: { id: true, name: true, email: true, status: true, createdAt: true },
    });
    return client;
  });

  fastify.get('/api/client/keys', { preHandler: authenticateClient }, async (request) => {
    const keys = await prisma.clientKey.findMany({
      where: { clientId: request.clientUser.id },
      select: {
        id: true,
        label: true,
        keyPrefix: true,
        creditsLimit: true,
        creditsUsed: true,
        status: true,
        expiresAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return keys;
  });

  fastify.get('/api/client/usage', { preHandler: authenticateClient }, async (request) => {
    const { page = 1, limit = 20 } = request.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const clientKeys = await prisma.clientKey.findMany({
      where: { clientId: request.clientUser.id },
      select: { id: true },
    });
    const keyIds = clientKeys.map((k) => k.id);

    const [logs, total] = await Promise.all([
      prisma.requestLog.findMany({
        where: { clientKeyId: { in: keyIds } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
        select: {
          id: true,
          model: true,
          endpoint: true,
          statusCode: true,
          tokensInput: true,
          tokensOutput: true,
          durationMs: true,
          createdAt: true,
        },
      }),
      prisma.requestLog.count({ where: { clientKeyId: { in: keyIds } } }),
    ]);

    return { logs, total, page: parseInt(page), limit: parseInt(limit) };
  });
}
