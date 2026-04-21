import type { Editorial } from '@/types';
import { EDITORIALS, getEditorialById as mockGetEditorialById } from '@/data/mockData';
import { getPrisma } from '@/lib/prisma';
import type { PressArticle } from '@prisma/client';

function formatDate(d: Date, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale === 'en' ? 'en' : 'es', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function mapRow(row: PressArticle, locale: string): Editorial {
  const ext = row.externalUrl?.trim() ?? '';
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    date: formatDate(row.publishedAt, locale),
    image: row.imageUrl,
    externalUrl: ext || undefined,
    author: row.author?.trim() || undefined,
    category: row.category?.trim() || undefined,
    body: row.body || undefined,
    videoUrl: row.videoUrl ?? undefined,
    youtubeId: row.youtubeId ?? undefined,
  };
}

export async function cmsGetPublishedEditorials(locale: string): Promise<Editorial[]> {
  const prisma = getPrisma();
  if (!prisma) return EDITORIALS;
  const rows = await prisma.pressArticle.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
  });
  return rows.map((r) => mapRow(r, locale));
}

export async function cmsGetEditorialById(
  id: string,
  locale: string,
): Promise<Editorial | undefined> {
  const prisma = getPrisma();
  if (!prisma) return mockGetEditorialById(id);
  const row = await prisma.pressArticle.findFirst({
    where: { id, published: true },
  });
  return row ? mapRow(row, locale) : undefined;
}

export async function cmsGetAllEditorialIds(): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return EDITORIALS.map((e) => e.id);
  const rows = await prisma.pressArticle.findMany({
    where: { published: true },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}
