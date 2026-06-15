import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import config from '../config.js';

const prisma = new PrismaClient();

export default async function authRoutes(fastify) {
  fastify.post('/api/auth/login', async (request, reply) => {
    const { username, password } = request.body || {};

    if (!username || !password) {
      return reply.status(400).send({ error: 'Username e password obrigatórios' });
    }

    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) {
      return reply.status(401).send({ error: 'Credenciais inválidas' });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign({ id: admin.id }, config.jwtSecret, { expiresIn: '24h' });
    const refreshToken = jwt.sign({ id: admin.id, type: 'refresh' }, config.jwtSecret, { expiresIn: '7d' });

    return { token, refreshToken, expiresIn: 86400 };
  });

  fastify.post('/api/auth/refresh', async (request, reply) => {
    const { refreshToken } = request.body || {};
    if (!refreshToken) {
      return reply.status(400).send({ error: 'Refresh token obrigatório' });
    }

    try {
      const payload = jwt.verify(refreshToken, config.jwtSecret);
      if (payload.type !== 'refresh') throw new Error();
      const token = jwt.sign({ id: payload.id }, config.jwtSecret, { expiresIn: '24h' });
      return { token, expiresIn: 86400 };
    } catch {
      return reply.status(401).send({ error: 'Refresh token inválido' });
    }
  });
}
