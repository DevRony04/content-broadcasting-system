import { PrismaClient } from '@prisma/client';

/**
 * Singleton Prisma client instance.
 * Re-uses the same connection pool across the entire application
 * and avoids exhausting database connections during hot-reloads.
 */
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // In development, attach to globalThis so hot-reloads don't spawn new clients.
  if (!globalThis.__prismaClient) {
    globalThis.__prismaClient = new PrismaClient({
      log: ['warn', 'error'],
    });
  }
  prisma = globalThis.__prismaClient;
}

export default prisma;
