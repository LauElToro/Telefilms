import type { Editorial } from '@/types';
import { EDITORIALS, getEditorialById as mockGetEditorialById } from '@/data/mockData';
import { editorialBodyForDisplay } from '@/lib/editorialHtml';
import { getPrisma } from '@/lib/prisma';
import type { PressArticle, PressCountryOverride } from '@prisma/client';
import { isHidden, publicRegionWhere } from '@/lib/visibility';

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

function applyPressOverride(row: PressArticle, override?: PressCountryOverride | null): PressArticle | null {
  if (!override) return row;
  if (isHidden(override)) return null;
  return {
    ...row,
    title: override.title?.trim() || row.title,
    subtitle: override.subtitle?.trim() || row.subtitle,
    body: override.body?.trim() || row.body,
    imageUrl: override.imageUrl?.trim() || row.imageUrl,
    externalUrl: override.externalUrl ?? row.externalUrl,
  };
}

function publishedPressWhere(locale: string, opts?: { featuredOnly?: boolean; carouselOnly?: boolean }) {
  return {
    ...publicRegionWhere(locale),
    imageUrl: { not: '' },
    NOT: { countryOverrides: { some: { country: locale, hidden: true } } },
    ...(opts?.featuredOnly ? { featuredOnHome: true } : {}),
    ...(opts?.carouselOnly ? { featuredInCarousel: true } : {}),
  };
}

export async function cmsCountPublishedEditorials(locale: string): Promise<number> {
  const prisma = getPrisma();
  if (!prisma) return EDITORIALS.length;
  return prisma.pressArticle.count({ where: publishedPressWhere(locale) });
}

export async function cmsGetPublishedEditorials(
  locale: string,
  opts?: { limit?: number; skip?: number; featuredOnly?: boolean; carouselOnly?: boolean },
): Promise<Editorial[]> {
  const limit = opts?.limit;
  const skip = opts?.skip ?? 0;
  const prisma = getPrisma();
  if (!prisma) {
    const list = EDITORIALS.map((e) => ({
      ...e,
      body: e.body ? editorialBodyForDisplay(e.body) : undefined,
    }));
    if (opts?.carouselOnly) return [];
    const sliced = list.slice(skip);
    return typeof limit === 'number' ? sliced.slice(0, limit) : sliced;
  }
  const rows = await prisma.pressArticle.findMany({
    where: publishedPressWhere(locale, opts),
    /** Los listados no muestran el cuerpo; con él la respuesta supera el límite de 5 MB de Prisma Accelerate. */
    omit: { body: true, bodyEn: true },
    include: { countryOverrides: { where: { country: locale }, omit: { body: true } } },
    orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
    ...(skip > 0 ? { skip } : {}),
    ...(typeof limit === 'number' ? { take: limit } : {}),
  });
  return rows
    .map(({ countryOverrides, ...r }) => {
      const override = countryOverrides[0];
      const merged = applyPressOverride(
        { ...r, body: '', bodyEn: '' },
        override ? { ...override, body: null } : undefined,
      );
      return merged ? mapRow(merged, 'es') : null;
    })
    .filter((x): x is Editorial => Boolean(x));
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
  const row = await prisma.pressArticle.findFirst({
    where: { id, ...publicRegionWhere(locale), imageUrl: { not: '' } },
    include: { countryOverrides: { where: { country: locale } } },
  });
  if (!row) return undefined;
  const merged = applyPressOverride(row, row.countryOverrides[0]);
  return merged ? mapRow(merged, 'es') : undefined;
}

export async function cmsGetAllEditorialIds(): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return EDITORIALS.map((e) => e.id);
  const rows = await prisma.pressArticle.findMany({
    where: { published: true, imageUrl: { not: '' } },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}
