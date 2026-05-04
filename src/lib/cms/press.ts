import type { Editorial } from '@/types';
import { EDITORIALS, getEditorialById as mockGetEditorialById } from '@/data/mockData';
import { editorialBodyForDisplay } from '@/lib/editorialHtml';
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

function isEnLocale(locale: string): boolean {
  return locale === 'en' || locale.toLowerCase().startsWith('en-');
}

function pickText(es: string, en: string, locale: string): string {
  const primary = es?.trim() ?? '';
  const secondary = en?.trim() ?? '';
  if (isEnLocale(locale)) return secondary || primary;
  return primary || secondary;
}

/** Legacy CMS guardaba subtítulo vacío como em dash. */
function cleanSubtitle(s: string): string {
  return s === '—' ? '' : s;
}

function categoryForLocale(row: PressArticle, locale: string): string {
  const picked = pickText(row.category, row.categoryEn, locale);
  const esCat = row.category?.trim() ?? '';
  const hasEn = Boolean(row.categoryEn?.trim());
  if (isEnLocale(locale) && !hasEn && esCat === 'Prensa') return 'Press';
  return picked;
}

function mapRow(row: PressArticle, locale: string): Editorial {
  const title = pickText(row.title, row.titleEn, locale);
  const subtitle = cleanSubtitle(pickText(row.subtitle, row.subtitleEn, locale));
  const bodyRaw = pickText(row.body, row.bodyEn, locale);
  const categoryRaw = categoryForLocale(row, locale);
  const authorRaw = pickText(row.author, row.authorEn, locale);
  const extEs = row.externalUrl?.trim() ?? '';
  const extEn = row.externalUrlEn?.trim() ?? '';
  const ext = isEnLocale(locale) ? extEn || extEs : extEs || extEn;

  const authorImg = row.authorImageUrl?.trim() ?? '';

  return {
    id: row.id,
    title,
    subtitle,
    date: formatDate(row.publishedAt, locale),
    image: row.imageUrl,
    externalUrl: ext || undefined,
    author: authorRaw || undefined,
    authorImage: authorImg || undefined,
    category: categoryRaw || undefined,
    body: bodyRaw ? editorialBodyForDisplay(bodyRaw) : undefined,
    videoUrl: row.videoUrl ?? undefined,
    youtubeId: row.youtubeId ?? undefined,
  };
}

export async function cmsGetPublishedEditorials(
  locale: string,
  opts?: { limit?: number },
): Promise<Editorial[]> {
  const limit = opts?.limit;
  const prisma = getPrisma();
  if (!prisma) {
    const list = EDITORIALS.map((e) => ({
      ...e,
      body: e.body ? editorialBodyForDisplay(e.body) : undefined,
    }));
    return typeof limit === 'number' ? list.slice(0, limit) : list;
  }
  const now = new Date();
  const rows = await prisma.pressArticle.findMany({
    where: { published: true, OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
    orderBy: { publishedAt: 'desc' },
    ...(typeof limit === 'number' ? { take: limit } : {}),
  });
  return rows.map((r) => mapRow(r, locale));
}

export async function cmsGetEditorialById(
  id: string,
  locale: string,
): Promise<Editorial | undefined> {
  const prisma = getPrisma();
  if (!prisma) {
    const e = mockGetEditorialById(id);
    if (!e) return undefined;
    return {
      ...e,
      body: e.body ? editorialBodyForDisplay(e.body) : undefined,
    };
  }
  const now = new Date();
  const row = await prisma.pressArticle.findFirst({
    where: { id, published: true, OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
  });
  return row ? mapRow(row, locale) : undefined;
}

export async function cmsGetAllEditorialIds(): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return EDITORIALS.map((e) => e.id);
  const now = new Date();
  const rows = await prisma.pressArticle.findMany({
    where: { published: true, OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}
