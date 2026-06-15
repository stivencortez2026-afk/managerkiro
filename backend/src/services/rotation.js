import { PrismaClient } from '@prisma/client';
import { decrypt } from './encryption.js';

const prisma = new PrismaClient();

let currentIndex = 0;

export async function getNextKiroKey() {
  const activeKeys = await prisma.kiroKey.findMany({
    where: { status: 'active' },
    orderBy: { id: 'asc' },
  });

  if (activeKeys.length === 0) {
    return null;
  }

  currentIndex = currentIndex % activeKeys.length;
  const selected = activeKeys[currentIndex];
  currentIndex = (currentIndex + 1) % activeKeys.length;

  return {
    id: selected.id,
    key: decrypt(selected.encryptedKey),
  };
}

export async function markKeyExhausted(kiroKeyId) {
  await prisma.kiroKey.update({
    where: { id: kiroKeyId },
    data: { status: 'exhausted' },
  });
  currentIndex = 0;
}

export async function handleKeyError(kiroKeyId, statusCode) {
  if (statusCode === 401 || statusCode === 403) {
    await markKeyExhausted(kiroKeyId);
    return true;
  }
  if (statusCode === 429) {
    // Rate limited — skip this key next time (just advance index)
    return true;
  }
  return false;
}
