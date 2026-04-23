import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

function isAccelerateOrDataProxyUrl(u: string): boolean {
  return u.startsWith('prisma+') || u.startsWith('prisma://');
}

function isDirectPostgresUrl(u: string): boolean {
  return u.startsWith('postgresql://') || u.startsWith('postgres://');
}

/**
 * Postgres por TCP/pooler (no Accelerate). Incluye `PRISMA_DATABASE_URL` si ya es una URL `postgres://` directa.
 * Ignora `file:` y URLs `prisma+*` para no mezclar con el driver equivocado.
 */
function pickDirectPostgresUrl(): string | null {
  const candidates = [
    process.env.POSTGRES_URL,
    process.env.DATABASE_URL,
    process.env.PRISMA_DIRECT_DATABASE_URL,
    process.env.PRISMA_DATABASE_URL,
  ].filter(Boolean) as string[];

  for (const raw of candidates) {
    const u = raw.trim();
    if (!u || !isDirectPostgresUrl(u)) continue;
    if (isAccelerateOrDataProxyUrl(u)) continue;
    return u;
  }

  return null;
}

/**
 * Prisma 6 con `PRISMA_DATABASE_URL` en formato `prisma+postgres://` (Accelerate / Prisma Postgres)
 * exige usar esa URL tal cual: si la sustituís por `postgresql://` desde otra env, falla con **P6001**.
 *
 * Si la URL del datasource es Accelerate → cliente sin override (lee `PRISMA_DATABASE_URL`).
 * Si es conexión directa → se puede forzar URL desde POSTGRES_URL / DATABASE_URL / etc.
 */
export function getPrisma(): PrismaClient | null {
  const schemaUrl = process.env.PRISMA_DATABASE_URL?.trim() ?? '';

  if (schemaUrl && isAccelerateOrDataProxyUrl(schemaUrl)) {
    if (globalForPrisma.prisma) return globalForPrisma.prisma;
    const prisma = new PrismaClient();
    if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
    return prisma;
  }

  const directUrl = pickDirectPostgresUrl();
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
