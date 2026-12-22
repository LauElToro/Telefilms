import type { Film } from '@/types';
import {
  FILM_IDS,
  getMockFilmById,
  getMockFilms,
  getPrincipalBannerFilms as getMockPrincipalBannerFilms,
} from '@/data/mockData';
import { getPrisma } from '@/lib/prisma';
import type { Film as PrismaFilm, FilmCountryOverride, Prisma } from '@prisma/client';
import { publicRegionWhere } from '@/lib/visibility';
import { isHidden } from '@/lib/visibility';
import { homeSectionsIncludeFeatured } from '@/lib/cms/homeFeatured';
import { actorNameKey } from '@/lib/actors';
import { HERO_REGIONAL_MAX } from '@/lib/heroCarousel';
import { isCountryCode } from '@/lib/countries';
import { cinemasForCountry } from '@/lib/cms/cinemas';
import { releaseDateToInput, resolvePublicTickets, ticketLinksFromJson } from '@/lib/tickets';
import { normalizeFilmGenres } from '@/lib/filmGenresI18n';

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
    releaseDate: override.releaseDate ?? row.releaseDate,
    ticketsJson: override.ticketsJson ?? row.ticketsJson,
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
  genres = normalizeFilmGenres(genres.map((g) => String(g)));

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
    releaseDate: releaseDateToInput(f.releaseDate) || undefined,
    tickets: ticketLinksFromJson(f.ticketsJson),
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
  const film = toPublicFilm(row, country);
  if (!film) return undefined;
  const override = pickOverride(row.countryOverrides, country);
  film.tickets = resolvePublicTickets(
    row.ticketsJson,
    override?.ticketsJson,
    row.country,
    country,
    await cinemasForCountry(country),
  );
  film.castMembers = await castMembersWithPhoto(film.cast);
  return film;
}

/** Busca la foto de cada nombre del reparto (también si el país lo reescribió). Sin foto queda `photo: ''`. */
async function castMembersWithPhoto(cast: string | undefined): Promise<{ name: string; photo: string }[]> {
  const prisma = getPrisma();
  const names = (cast ?? '')
    .split(/[,;\n]/)
    .map((name) => name.trim())
    .filter(Boolean);
  if (names.length === 0) return [];
  if (!prisma) return names.map((name) => ({ name, photo: '' }));
  const actors = await prisma.actor.findMany({
    where: { nameKey: { in: names.map(actorNameKey) }, photoUrl: { not: '' } },
    select: { nameKey: true, photoUrl: true },
  });
  const photoByKey = new Map(actors.map((a) => [a.nameKey, a.photoUrl]));
  return names.map((name) => ({ name, photo: photoByKey.get(actorNameKey(name)) ?? '' }));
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

type HeroBanner = {
  id: string;
  imageUrl: string;
  videoUrl?: string;
  linkUrl?: string;
  title?: string;
  subtitle?: string;
  year?: number;
};

/** `seconds`: tiempo en pantalla elegido en el panel; si falta, el carrusel usa su valor por defecto. */
export type HeroSlide =
  | { kind: 'film'; film: Film; seconds?: number }
  | { kind: 'banner'; banner: HeroBanner; seconds?: number };

type BannerWithOverrides = Prisma.HomeBannerGetPayload<{ include: { countryOverrides: true } }>;

function toHeroBanner(b: BannerWithOverrides, country: string): HeroBanner | null {
  const ov = b.countryOverrides.find((o) => o.country === country);
  if (ov?.hidden) return null;
  return {
    id: b.id,
    imageUrl: ov?.imageUrl?.trim() || b.imageUrl,
    videoUrl: b.videoUrl?.trim() || undefined,
    linkUrl: (ov?.linkUrl ?? b.linkUrl).trim() || undefined,
    title: (ov?.title ?? b.title).trim() || undefined,
    subtitle: (ov?.subtitle ?? b.subtitle).trim() || undefined,
    year: b.year ?? undefined,
  };
}

export async function cmsGetPrincipalHeroSlides(country: string): Promise<HeroSlide[]> {
  const prisma = getPrisma();
  if (!prisma) {
    return cmsGetPrincipalBannerFilms(country).then((films) => films.map((f) => ({ kind: 'film' as const, film: f })));
  }

  const where = publicRegionWhere(country);
  const [films, banners, slot] = await Promise.all([
    prisma.film.findMany({
      where: { ...where, country: null, thumbnailUrl: { not: '' }, bannerOrder: { not: null } },
      include: { countryOverrides: { where: { country } } },
      orderBy: { bannerOrder: 'asc' },
    }),
    prisma.homeBanner.findMany({
      where: { ...where, country: null, bannerOrder: { not: null } },
      include: { countryOverrides: { where: { country } } },
      orderBy: { bannerOrder: 'asc' },
    }),
    isCountryCode(country) ? prisma.homeCountrySlot.findUnique({ where: { country } }) : null,
  ]);

  const filmSlides = films
    .map((r) => {
      const film = toPublicFilm(r, country);
      return film
        ? { order: r.bannerOrder ?? 999, slide: { kind: 'film' as const, film, seconds: r.bannerSeconds ?? undefined } }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const bannerSlides = banners
    .map((b) => {
      const banner = toHeroBanner(b, country);
      return banner
        ? { order: b.bannerOrder ?? 999, slide: { kind: 'banner' as const, banner, seconds: b.bannerSeconds ?? undefined } }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const slides: HeroSlide[] = [...filmSlides, ...bannerSlides]
    .sort((a, b) => a.order - b.order)
    .slice(0, HERO_REGIONAL_MAX)
    .map((x) => x.slide);

  const extra = slot ? await countrySlotSlide(slot, country) : null;
  if (extra) {
    const dup = slides.some((s) =>
      s.kind === 'film' && extra.kind === 'film' ? s.film.id === extra.film.id : s.kind === 'banner' && extra.kind === 'banner' && s.banner.id === extra.banner.id,
    );
    if (!dup) slides.push(extra);
  }
  return slides;
}

/** Banner 6: lo que eligió el país, si sigue publicado y visible ahí. */
async function countrySlotSlide(
  slot: { filmId: string | null; bannerId: string | null; seconds: number | null },
  country: string,
): Promise<HeroSlide | null> {
  const prisma = getPrisma();
  if (!prisma) return null;
  const where = publicRegionWhere(country);
  const seconds = slot.seconds ?? undefined;
  if (slot.filmId) {
    const row = await prisma.film.findFirst({
      where: { ...where, id: slot.filmId, thumbnailUrl: { not: '' } },
      include: { countryOverrides: { where: { country } } },
    });
    const film = row ? toPublicFilm(row, country) : null;
    return film ? { kind: 'film', film, seconds } : null;
  }
  if (slot.bannerId) {
    const row = await prisma.homeBanner.findFirst({
      where: { ...where, id: slot.bannerId },
      include: { countryOverrides: { where: { country } } },
    });
    const banner = row ? toHeroBanner(row, country) : null;
    return banner ? { kind: 'banner', banner, seconds } : null;
  }
  return null;
}

export { PRINCIPAL_BANNER_FILM_IDS } from '@/data/mockData';
