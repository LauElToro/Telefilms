import type { Film } from '@/types';
import {
  FILM_IDS,
  getMockFilmById,
  getMockFilms,
  getPrincipalBannerFilms as getMockPrincipalBannerFilms,
} from '@/data/mockData';
import { getPrisma } from '@/lib/prisma';
import type { Film as PrismaFilm, FilmCountryOverride } from '@prisma/client';
import { publicRegionWhere } from '@/lib/visibility';
import { isHidden } from '@/lib/visibility';
import { homeSectionsIncludeFeatured } from '@/lib/cms/homeFeatured';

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

function applyFilmOverride(row: PrismaFilm, override?: FilmCountryOverride | null): PrismaFilm | null {
  if (!override) return row;
  if (isHidden(override)) return null;
  return {
    ...row,
    title: override.title?.trim() || row.title,
    subtitle: override.subtitle ?? row.subtitle,
    thumbnailUrl: override.thumbnailUrl?.trim() || row.thumbnailUrl,
    backdropUrl: override.backdropUrl?.trim() || row.backdropUrl,
    description: override.description?.trim() || row.description,
    castText: override.castText ?? row.castText,
    director: override.director?.trim() || row.director,
    duration: override.duration?.trim() || row.duration,
    genresJson: override.genresJson?.trim() || row.genresJson,
    youtubeTrailerId: override.youtubeTrailerId ?? row.youtubeTrailerId,
    videoUrl: override.videoUrl ?? row.videoUrl,
  };
}

function pickOverride(
  overrides: FilmCountryOverride[] | undefined,
  country: string,
): FilmCountryOverride | undefined {
  return overrides?.find((o) => o.country === country);
}

function mapRow(f: PrismaFilm): Film {
  let genres: string[] = [];
  try {
    genres = JSON.parse(f.genresJson) as string[];
    if (!Array.isArray(genres)) genres = [];
  } catch {
    genres = [];
  }

  const split = splitLegacyDescriptionAndCast(f.description, f.castText);
  return {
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
    featuredOnHome: homeSectionsIncludeFeatured(f.homeSectionsJson),
  };
}

type FilmWithOverrides = PrismaFilm & {
  countryOverrides?: FilmCountryOverride[];
  gallery?: { url: string; sortOrder: number }[];
};

function toPublicFilm(row: FilmWithOverrides, country: string): Film | null {
  const merged = applyFilmOverride(row, pickOverride(row.countryOverrides, country));
  if (!merged) return null;
  const film = mapRow(merged);
  film.gallery = (row.gallery ?? [])
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((g) => g.url)
    .filter(Boolean);
  return film;
}

export async function cmsGetPublishedFilms(country: string): Promise<Film[]> {
  const prisma = getPrisma();
  if (!prisma) return getMockFilms('es');
  const rows = await prisma.film.findMany({
    where: { ...publicRegionWhere(country), thumbnailUrl: { not: '' } },
    include: { countryOverrides: { where: { country } }, gallery: true },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => toPublicFilm(r, country)).filter((x): x is Film => Boolean(x));
}

export async function cmsGetFilmById(id: string, country: string): Promise<Film | undefined> {
  const prisma = getPrisma();
  if (!prisma) return getMockFilmById(id, 'es');
  const row = await prisma.film.findFirst({
    where: { id, ...publicRegionWhere(country), thumbnailUrl: { not: '' } },
    include: { countryOverrides: { where: { country } }, gallery: true },
  });
  if (!row) return undefined;
  return toPublicFilm(row, country) ?? undefined;
}

export async function cmsGetAllFilmIds(country?: string): Promise<string[]> {
  const prisma = getPrisma();
  if (!prisma) return [...FILM_IDS];
  const rows = await prisma.film.findMany({
    where: country
      ? { ...publicRegionWhere(country), thumbnailUrl: { not: '' } }
      : { published: true, thumbnailUrl: { not: '' } },
    select: { id: true, countryOverrides: country ? { where: { country } } : false },
  });
  if (!country) return rows.map((r) => r.id);
  return rows
    .filter((r) => !r.countryOverrides?.some((o) => o.hidden))
    .map((r) => r.id);
}

export async function cmsGetPrincipalBannerFilms(country: string): Promise<Film[]> {
  const prisma = getPrisma();
  if (!prisma) return getMockPrincipalBannerFilms('es');
  const where = { ...publicRegionWhere(country), thumbnailUrl: { not: '' }, bannerOrder: { not: null } };
  const rows = await prisma.film.findMany({
    where,
    include: { countryOverrides: { where: { country } } },
    orderBy: { bannerOrder: 'asc' },
  });
  const mapped = rows.map((r) => toPublicFilm(r, country)).filter((x): x is Film => Boolean(x));
  if (mapped.length > 0) return mapped;
  return (await cmsGetPublishedFilms(country)).slice(0, 5);
}

export type HeroSlide =
  | { kind: 'film'; film: Film }
  | {
      kind: 'banner';
      banner: {
        id: string;
        imageUrl: string;
        videoUrl?: string;
        linkUrl?: string;
        title?: string;
        subtitle?: string;
        year?: number;
      };
    };

export async function cmsGetPrincipalHeroSlides(country: string): Promise<HeroSlide[]> {
  const prisma = getPrisma();
  if (!prisma) {
    return cmsGetPrincipalBannerFilms(country).then((films) => films.map((f) => ({ kind: 'film' as const, film: f })));
  }

  const where = publicRegionWhere(country);
  const [films, banners] = await Promise.all([
    prisma.film.findMany({
      where: { ...where, thumbnailUrl: { not: '' }, bannerOrder: { not: null } },
      include: { countryOverrides: { where: { country } } },
      orderBy: { bannerOrder: 'asc' },
    }),
    prisma.homeBanner.findMany({
      where: { ...where, bannerOrder: { not: null } },
      include: { countryOverrides: { where: { country } } },
      orderBy: { bannerOrder: 'asc' },
    }),
  ]);

  const filmSlides = films
    .map((r) => {
      const film = toPublicFilm(r, country);
      return film ? { kind: 'film' as const, order: r.bannerOrder ?? 999, film } : null;
    })
    .filter((x): x is { kind: 'film'; order: number; film: Film } => Boolean(x));

  const bannerSlides = banners
    .map((b) => {
      const ov = b.countryOverrides.find((o) => o.country === country);
      if (ov?.hidden) return null;
      return {
        kind: 'banner' as const,
        order: b.bannerOrder ?? 999,
        banner: {
          id: b.id,
          imageUrl: ov?.imageUrl?.trim() || b.imageUrl,
          videoUrl: b.videoUrl?.trim() || undefined,
          linkUrl: (ov?.linkUrl ?? b.linkUrl).trim() || undefined,
          title: (ov?.title ?? b.title).trim() || undefined,
          subtitle: (ov?.subtitle ?? b.subtitle).trim() || undefined,
          year: b.year ?? undefined,
        },
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return [...filmSlides, ...bannerSlides]
    .sort((a, b) => a.order - b.order)
    .slice(0, 5)
    .map((x) => (x.kind === 'film' ? { kind: 'film', film: x.film } : { kind: 'banner', banner: x.banner }));
}

export { PRINCIPAL_BANNER_FILM_IDS } from '@/data/mockData';
