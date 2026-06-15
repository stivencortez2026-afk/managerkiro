import jwt from 'jsonwebtoken';
import config from '../config.js';

export async function adminAuth(request, reply) {
  const header = request.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return reply.status(401).send({ error: 'Token não fornecido' });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, config.jwtSecret);
    request.adminId = payload.id;
  } catch {
    return reply.status(401).send({ error: 'Token inválido ou expirado' });
  }
}
