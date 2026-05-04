import type { Film } from '@/types';
import {
  FILM_IDS,
  getMockFilmById,
  getMockFilms,
  getPrincipalBannerFilms as getMockPrincipalBannerFilms,
} from '@/data/mockData';
import { findDocFilmByTrailerRef } from '@/lib/docFilmsI18n';
import { translateFilmGenresToEnglish } from '@/lib/filmGenresI18n';
import { getPrisma } from '@/lib/prisma';
import type { Film as PrismaFilm } from '@prisma/client';

/** Descripciones viejas: `Reparto: …\n\n…` o `Cast: …` mezclado en un solo campo. */
function splitLegacyDescriptionAndCast(
  description: string,
  castFromDb: string | null | undefined,
): { description: string; cast?: string } {
  const trimmedCast = castFromDb?.trim();
  if (trimmedCast) return { description, cast: trimmedCast };

  const raw = description.trim();
  const m = /^(?:Reparto|Cast):\s*([^\n]+)\n\n([\s\S]+)$/i.exec(raw);
  if (m) {
    return { description: m[2].trim(), cast: m[1].trim() };
  }
  return { description };
}

function trimText(s: string | null | undefined): string {
  return (s ?? '').trim();
}

function isEnLocale(locale: string): boolean {
  return locale === 'en' || locale.toLowerCase().startsWith('en-');
}

/** Texto EN: prioridad CMS (`*En`), si vacío catálogo doc por trailer, si no español. */
function pickEnLine(
  db: string | null | undefined,
  doc: string | undefined,
  es: string,
): string {
  const a = trimText(db);
  if (a) return (db as string).trim();
  const b = trimText(doc);
  if (b) return b;
  return es;
}

function pickEnOptional(
  db: string | null | undefined,
  doc: string | undefined,
  es: string | undefined,
): string | undefined {
  const a = trimText(db);
  if (a) return (db as string).trim();
  const b = trimText(doc);
  if (b) return b;
  return es && trimText(es) ? es : undefined;
}

function mapRow(f: PrismaFilm, locale: string): Film {
  let genres: string[] = [];
  try {
    genres = JSON.parse(f.genresJson) as string[];
    if (!Array.isArray(genres)) genres = [];
  } catch {
    genres = [];
  }

  const split = splitLegacyDescriptionAndCast(f.description, f.castText);
  const base: Film = {
    id: f.id,
    title: f.title,
    subtitle: f.subtitle ?? undefined,
    year: f.year,
    director: f.director,
    thumbnail: f.thumbnailUrl,
    backdrop: f.backdropUrl,
    rating: f.rating,
    duration: f.duration,
    genres,
    description: split.description,
    cast: split.cast,
    youtubeTrailerId: f.youtubeTrailerId ?? undefined,
    videoUrl: f.videoUrl ?? undefined,
    avgRating: f.avgRating,
  };

  if (!isEnLocale(locale)) return base;

  const doc = findDocFilmByTrailerRef(f.videoUrl, f.youtubeTrailerId);

  /** Una sola lista en ES en CMS; en EN se traducen. Si solo hay doc (sin fila CMS), respetar `genresEn` del doc. */
  const genresForEn =
    genres.length > 0
      ? translateFilmGenresToEnglish(genres)
      : doc?.genresEn?.length
        ? doc.genresEn
        : genres;

  const castEs = split.cast ?? '';

  return {
    ...base,
    title: pickEnLine(f.titleEn, doc?.titleEn, f.title),
    subtitle: pickEnOptional(f.subtitleEn, doc?.subtitleEn, f.subtitle ?? undefined),
    director: pickEnLine(f.directorEn, undefined, f.director),
    duration: pickEnLine(f.durationEn, doc?.durationEn, f.duration),
    genres: genresForEn,
    description: pickEnLine(f.descriptionEn, doc?.descriptionEn, split.description),
    cast: pickEnLine(f.castTextEn, undefined, castEs),
  };
}

export async function cmsGetPublishedFilms(locale: string): Promise<Film[]> {
  const prisma = getPrisma();
  if (!prisma) return getMockFilms(locale);
  const now = new Date();
  const rows = await prisma.film.findMany({
    where: {
      published: true,
      OR: [{ publishFrom: null }, { publishFrom: { lte: now } }],
    },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => mapRow(r, locale));
}

export async function cmsGetFilmById(id: string, locale: string): Promise<Film | undefined> {
  const prisma = getPrisma();
  if (!prisma) return getMockFilmById(id, locale);
  const now = new Date();
  const row = await prisma.film.findFirst({
    where: { id, published: true, OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
  });
  return row ? mapRow(row, locale) : undefined;
}

export async function cmsGetAllFilmIds(): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return [...FILM_IDS];
  const now = new Date();
  const rows = await prisma.film.findMany({
    where: { published: true, OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function cmsGetPrincipalBannerFilms(locale: string): Promise<Film[]> {
  const prisma = getPrisma();
  if (!prisma) return getMockPrincipalBannerFilms(locale);
  const now = new Date();
  const rows = await prisma.film.findMany({
    where: {
      published: true,
      bannerOrder: { not: null },
      OR: [{ publishFrom: null }, { publishFrom: { lte: now } }],
    },
    orderBy: { bannerOrder: 'asc' },
  });
  if (rows.length > 0) return rows.map((r) => mapRow(r, locale));
  const fallback = await prisma.film.findMany({
    where: { published: true, OR: [{ publishFrom: null }, { publishFrom: { lte: now } }] },
    take: 5,
    orderBy: { createdAt: 'desc' },
  });
  return fallback.map((r) => mapRow(r, locale));
}

export type HeroSlide =
  | { kind: 'film'; film: Film }
  | {
      kind: 'banner';
      banner: {
        id: string;
        imageUrl: string;
        linkUrl?: string;
        title?: string;
        subtitle?: string;
        year?: number;
      };
    };

export async function cmsGetPrincipalHeroSlides(locale: string): Promise<HeroSlide[]> {
  const prisma = getPrisma();
  if (!prisma) return cmsGetPrincipalBannerFilms(locale).then((films) => films.map((f) => ({ kind: 'film', film: f })));

  const now = new Date();
  const [films, banners] = await Promise.all([
    prisma.film.findMany({
      where: {
        published: true,
        bannerOrder: { not: null },
        OR: [{ publishFrom: null }, { publishFrom: { lte: now } }],
      },
      orderBy: { bannerOrder: 'asc' },
    }),
    prisma.homeBanner.findMany({
      where: {
        published: true,
        bannerOrder: { not: null },
        OR: [{ publishFrom: null }, { publishFrom: { lte: now } }],
      },
      orderBy: { bannerOrder: 'asc' },
    }),
  ]);

  const filmSlides = films.map((r) => ({ kind: 'film' as const, order: r.bannerOrder ?? 999, film: mapRow(r, locale) }));
  const bannerSlides = banners.map((b) => ({
    kind: 'banner' as const,
    order: b.bannerOrder ?? 999,
    banner: {
      id: b.id,
      imageUrl: b.imageUrl,
      linkUrl: b.linkUrl.trim() || undefined,
      title: b.title.trim() || undefined,
      subtitle: b.subtitle.trim() || undefined,
      year: b.year ?? undefined,
    },
  }));

  return [...filmSlides, ...bannerSlides]
    .sort((a, b) => a.order - b.order)
    .slice(0, 5)
    .map((x) => (x.kind === 'film' ? { kind: 'film', film: x.film } : { kind: 'banner', banner: x.banner }));
}

export { PRINCIPAL_BANNER_FILM_IDS } from '@/data/mockData';
