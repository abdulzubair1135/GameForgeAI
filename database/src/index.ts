import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | null = null;

export function getPrismaClient(databaseUrl?: string): PrismaClient {
  if (!prisma) {
    const url = databaseUrl || process.env.DATABASE_URL || 'file:./gameforge.db';
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: url,
        },
      },
    });
  }
  return prisma;
}

export * from '@prisma/client';
