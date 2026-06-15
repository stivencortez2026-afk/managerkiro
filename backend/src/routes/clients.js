import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { adminAuth } from '../middleware/auth.js';

const prisma = new PrismaClient();

export default async function clientsRoutes(fastify) {
  fastify.addHook('onRequest', adminAuth);

  fastify.get('/api/clients', async (request, reply) => {
    const clients = await prisma.client.findMany({
      include: {
        clientKeys: {
          select: {
            id: true,
            label: true,
            keyPrefix: true,
            creditsLimit: true,
            creditsUsed: true,
            status: true,
            createdAt: true,
            expiresAt: true,
          },
        },
        _count: { select: { clientKeys: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return clients.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      status: c.status,
      createdAt: c.createdAt,
      keysCount: c._count.clientKeys,
      totalCredits: c.clientKeys.reduce((sum, k) => sum + k.creditsLimit, 0),
      usedCredits: c.clientKeys.reduce((sum, k) => sum + k.creditsUsed, 0),
    }));
  });

  fastify.post('/api/clients', async (request, reply) => {
    const { name, email, password } = request.body;

    if (!name || !email || !password) {
      return reply.status(400).send({ error: 'name, email e password são obrigatórios' });
    }

    const existing = await prisma.client.findUnique({ where: { email } });
    if (existing) {
      return reply.status(409).send({ error: 'Email já cadastrado' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const client = await prisma.client.create({
      data: { name, email, passwordHash },
    });

    return reply.status(201).send({
      id: client.id,
      name: client.name,
      email: client.email,
      status: client.status,
      createdAt: client.createdAt,
    });
  });

  fastify.put('/api/clients/:id', async (request, reply) => {
    const { id } = request.params;
    const { name, email, password, status } = request.body;

    const data = {};
    if (name) data.name = name;
    if (email) data.email = email;
    if (status) data.status = status;
    if (password) data.passwordHash = await bcrypt.hash(password, 12);

    const client = await prisma.client.update({
      where: { id },
      data,
    });

    return { id: client.id, name: client.name, email: client.email, status: client.status };
  });

  fastify.delete('/api/clients/:id', async (request, reply) => {
    const { id } = request.params;
    await prisma.client.delete({ where: { id } });
    return { success: true };
  });
}
