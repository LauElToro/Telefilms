import type { Film } from '@/types';
import {
  FILM_IDS,
  getMockFilmById,
  getMockFilms,
  getPrincipalBannerFilms as getMockPrincipalBannerFilms,
} from '@/data/mockData';
import { findDocFilmByTrailerRef } from '@/lib/docFilmsI18n';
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

function parseHomeSections(json: string | null | undefined): string[] | undefined {
  try {
    const a = JSON.parse(json ?? '[]') as unknown;
    if (!Array.isArray(a)) return undefined;
    const out = a.filter((x): x is string => typeof x === 'string');
    return out.length ? out : undefined;
  } catch {
    return undefined;
  }
}

function mapRow(f: PrismaFilm, locale: string): Film {
  let genres: string[] = [];
  try {
    genres = JSON.parse(f.genresJson) as string[];
    if (!Array.isArray(genres)) genres = [];
  } catch {
    genres = [];
  }

  const homeSections = parseHomeSections(f.homeSectionsJson);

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
    homeSections,
  };

  if (locale !== 'en') return base;

  const doc = findDocFilmByTrailerRef(f.videoUrl, f.youtubeTrailerId);
  if (!doc?.titleEn) return base;

  return {
    ...base,
    title: doc.titleEn,
    subtitle: doc.subtitleEn ?? undefined,
    genres: doc.genresEn?.length ? doc.genresEn : genres,
    description: doc.descriptionEn ?? doc.description,
    cast: doc.cast,
  };
}

export async function cmsGetPublishedFilms(locale: string): Promise<Film[]> {
  const prisma = getPrisma();
  if (!prisma) return getMockFilms(locale);
  const rows = await prisma.film.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => mapRow(r, locale));
}

export async function cmsGetFilmById(id: string, locale: string): Promise<Film | undefined> {
  const prisma = getPrisma();
  if (!prisma) return getMockFilmById(id, locale);
  const row = await prisma.film.findFirst({
    where: { id, published: true },
  });
  return row ? mapRow(row, locale) : undefined;
}

export async function cmsGetAllFilmIds(): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return [...FILM_IDS];
  const rows = await prisma.film.findMany({
    where: { published: true },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function cmsGetPrincipalBannerFilms(locale: string): Promise<Film[]> {
  const prisma = getPrisma();
  if (!prisma) return getMockPrincipalBannerFilms(locale);
  const rows = await prisma.film.findMany({
    where: { published: true, bannerOrder: { not: null } },
    orderBy: { bannerOrder: 'asc' },
  });
  if (rows.length > 0) return rows.map((r) => mapRow(r, locale));
  const fallback = await prisma.film.findMany({
    where: { published: true },
    take: 5,
    orderBy: { createdAt: 'desc' },
  });
  return fallback.map((r) => mapRow(r, locale));
}

export { PRINCIPAL_BANNER_FILM_IDS } from '@/data/mockData';
