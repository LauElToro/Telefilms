import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

/**
 * En build (Netlify/Vercel) Prisma Accelerate (`prisma+postgres://…`) a veces no está disponible
 * y rompe `next build` al ejecutar `generateStaticParams` / `sitemap`.
 * Preferimos conexión directa Postgres cuando exista.
 */
function pickDirectDatabaseUrl(): string | null {
  const candidates = [
    process.env.POSTGRES_URL,
    process.env.DATABASE_URL,
    process.env.PRISMA_DIRECT_DATABASE_URL,
  ].filter(Boolean) as string[];

  for (const raw of candidates) {
    const u = raw.trim();
    if (!u) continue;
    // Evitar URLs de Accelerate/Data Proxy para el cliente runtime en Node.
    if (u.startsWith('prisma+') || u.startsWith('prisma://')) continue;
    return u;
  }

  return null;
}

export function getPrisma(): PrismaClient | null {
  const directUrl = pickDirectDatabaseUrl();
  if (!directUrl) return null;

  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const prisma = new PrismaClient({
    datasources: {
      db: { url: directUrl },
    },
  });

  if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
  return prisma;
}
