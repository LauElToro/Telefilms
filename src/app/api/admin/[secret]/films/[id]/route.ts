import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import {
  canAccessRegion,
  canEditField,
  canMutateCanonical,
  canSeeCountryContent,
  FIELD_TO_FILM_KEYS,
  ownsCountryContent,
  resolveContentTarget,
} from '@/lib/adminAuth';
import type { FieldPermission } from '@/lib/countries';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { autoTranslateIfMissing } from '@/lib/autoTranslate';
import { normalizeFilmGenres, translateFilmGenresToEnglish } from '@/lib/filmGenresI18n';
import { getPrisma } from '@/lib/prisma';
import { homeSectionsJsonWithFeatured } from '@/lib/cms/homeFeatured';
import { parseActorInputs, syncFilmActors } from '@/lib/actors';
import { trailerFieldsFromUrl } from '@/lib/youtube';
import { parseTicketLinks, releaseDateFromInput } from '@/lib/tickets';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string; id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const row = await prisma.film.findUnique({
    where: { id },
    include: {
      gallery: { orderBy: { sortOrder: 'asc' } },
      actors: {
        orderBy: { sortOrder: 'asc' },
        select: { actor: { select: { id: true, name: true } } },
      },
      ...(auth.user.scope === 'COUNTRY' && auth.user.country
        ? { countryOverrides: { where: { country: auth.user.country } } }
        : {}),
    },
  });
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!canAccessRegion(auth.user, row.region) || !canSeeCountryContent(auth.user, row.country)) {
    return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
  }
  const { actors, ...item } = row;
  return NextResponse.json({ item: { ...item, actors: actors.map((a) => a.actor) }, me: auth.user });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const current = await prisma.film.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!canAccessRegion(auth.user, current.region) || !canSeeCountryContent(auth.user, current.country)) {
    return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
  }
  const ownFilm = ownsCountryContent(auth.user, current.country);

  if (auth.user.scope === 'COUNTRY' && auth.user.country && !ownFilm) {
    const allowed = new Set(
      (Object.keys(FIELD_TO_FILM_KEYS) as FieldPermission[]).filter((f) => canEditField(auth.user, f)),
    );
    const ov: Record<string, unknown> = {};
    if (allowed.has('title') && body.title != null) ov.title = String(body.title).trim();
    if (allowed.has('subtitle') && body.subtitle !== undefined) ov.subtitle = strOrNull(body.subtitle);
    if (allowed.has('image') && body.thumbnailUrl != null) ov.thumbnailUrl = String(body.thumbnailUrl).trim();
    if (allowed.has('backdrop') && body.backdropUrl != null) ov.backdropUrl = String(body.backdropUrl).trim();
    if (allowed.has('description') && body.description != null) ov.description = String(body.description).trim();
    const ovActors = parseActorInputs(body.actors);
    if (allowed.has('cast') && ovActors) ov.castText = ovActors.map((a) => a.name).join(', ');
    else if (allowed.has('cast') && body.castText !== undefined) ov.castText = String(body.castText ?? '').trim();
    if (allowed.has('director') && body.director != null) ov.director = String(body.director).trim();
    if (allowed.has('duration') && body.duration != null) ov.duration = String(body.duration).trim();
    if (allowed.has('genres') && Array.isArray(body.genres)) {
      ov.genresJson = JSON.stringify(
        normalizeFilmGenres((body.genres as unknown[]).map((g) => String(g).trim()).filter(Boolean)),
      );
    }
    if (allowed.has('trailer') && body.videoUrl !== undefined) {
      Object.assign(ov, trailerFieldsFromUrl(body.videoUrl));
    }
    if (allowed.has('visibility') && body.hidden != null) ov.hidden = Boolean(body.hidden);
    // Estreno y cines cambian en cada país: no dependen de los permisos por campo.
    if (body.releaseDate !== undefined) ov.releaseDate = releaseDateFromInput(body.releaseDate);
    if (body.tickets !== undefined) {
      const tickets = parseTicketLinks(body.tickets);
      ov.ticketsJson = tickets ? JSON.stringify(tickets) : null;
    }
    const item = await prisma.filmCountryOverride.upsert({
      where: { filmId_country: { filmId: id, country: auth.user.country } },
      create: { filmId: id, country: auth.user.country, ...ov },
      update: ov,
    });
    return NextResponse.json({ item, override: true });
  }

  const canonical = canMutateCanonical(auth.user);
  if (!canonical && !ownFilm) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const data: Record<string, unknown> = {};
  if (canonical && (body.country !== undefined || body.region !== undefined)) {
    const target = resolveContentTarget(
      auth.user,
      body.country !== undefined ? body.country : current.country,
      body.region ?? current.region,
    );
    if (!target.ok) return NextResponse.json({ error: target.error }, { status: 400 });
    data.country = target.country;
    data.region = target.region;
    if (target.country || target.region !== current.region) {
      data.bannerOrder = null;
      data.bannerSeconds = null;
    }
  }
  if (body.title != null) data.title = String(body.title).trim();
  if (body.subtitle !== undefined) data.subtitle = strOrNull(body.subtitle);
  if (body.year != null) data.year = Math.round(Number(body.year));
  if (body.director != null) data.director = String(body.director).trim();
  if (body.thumbnailUrl != null) data.thumbnailUrl = String(body.thumbnailUrl).trim();
  if (body.backdropUrl != null) data.backdropUrl = String(body.backdropUrl).trim();
  if (body.rating != null) data.rating = String(body.rating).trim();
  if (body.duration != null) data.duration = String(body.duration).trim();
  if (body.durationEn !== undefined) data.durationEn = strOrNull(body.durationEn);
  if (body.genres != null && Array.isArray(body.genres)) {
    const genres = (body.genres as unknown[]).map((g) => String(g).trim()).filter(Boolean);
    const g = normalizeFilmGenres(genres.length ? genres : ['General']);
    data.genresJson = JSON.stringify(g);
    data.genresJsonEn = JSON.stringify(translateFilmGenresToEnglish(g));
  }
  if (body.description != null) data.description = String(body.description).trim();
  if (body.descriptionEn !== undefined) data.descriptionEn = String(body.descriptionEn ?? '').trim();
  const actors = parseActorInputs(body.actors);
  if (!actors && body.castText !== undefined) data.castText = String(body.castText ?? '').trim();
  if (!actors && body.castTextEn !== undefined) data.castTextEn = String(body.castTextEn ?? '').trim();
  if (body.titleEn !== undefined) data.titleEn = strOrNull(body.titleEn);
  if (body.subtitleEn !== undefined) data.subtitleEn = strOrNull(body.subtitleEn);
  if (body.directorEn !== undefined) data.directorEn = strOrNull(body.directorEn);
  if (body.videoUrl !== undefined) Object.assign(data, trailerFieldsFromUrl(body.videoUrl));
  if (body.releaseDate !== undefined) data.releaseDate = releaseDateFromInput(body.releaseDate);
  if (body.tickets !== undefined) data.ticketsJson = JSON.stringify(parseTicketLinks(body.tickets) ?? []);
  if (body.avgRating != null) data.avgRating = Number(body.avgRating);
  if (body.published != null) data.published = Boolean(body.published);
  if (body.publishTo !== undefined) {
    if (typeof body.publishTo === 'string' && body.publishTo) {
      const d = new Date(body.publishTo);
      data.publishTo = Number.isFinite(d.getTime()) ? d : null;
    } else {
      data.publishTo = null;
    }
  }
  if (body.publishFrom !== undefined) {
    if (typeof body.publishFrom === 'string' && body.publishFrom) {
      const d = new Date(body.publishFrom);
      data.publishFrom = Number.isFinite(d.getTime()) ? d : null;
    } else {
      data.publishFrom = null;
    }
  }
  if (canonical && body.bannerOrder !== undefined) {
    data.bannerOrder =
      body.bannerOrder === null || body.bannerOrder === ''
        ? null
        : Math.round(Number(body.bannerOrder));
  }
  if (body.featuredOnHome != null) {
    data.homeSectionsJson = homeSectionsJsonWithFeatured(
      current.homeSectionsJson,
      Boolean(body.featuredOnHome),
    );
  }
  try {
    const mergedTitle = {
      es: typeof data.title === 'string' ? (data.title as string) : current.title,
      en: typeof data.titleEn === 'string' ? (data.titleEn as string) : (current.titleEn ?? ''),
    };
    const mergedSubtitle = {
      es: typeof data.subtitle === 'string' ? (data.subtitle as string) : (current.subtitle ?? ''),
      en: typeof data.subtitleEn === 'string' ? (data.subtitleEn as string) : (current.subtitleEn ?? ''),
    };
    const mergedDirector = {
      es: typeof data.director === 'string' ? (data.director as string) : current.director,
      en: typeof data.directorEn === 'string' ? (data.directorEn as string) : (current.directorEn ?? ''),
    };
    const mergedDuration = {
      es: typeof data.duration === 'string' ? (data.duration as string) : current.duration,
      en: typeof data.durationEn === 'string' ? (data.durationEn as string) : (current.durationEn ?? ''),
    };
    const mergedDescription = {
      es: typeof data.description === 'string' ? (data.description as string) : current.description,
      en: typeof data.descriptionEn === 'string' ? (data.descriptionEn as string) : (current.descriptionEn ?? ''),
    };
    const tTitle = await autoTranslateIfMissing({ es: mergedTitle.es, en: mergedTitle.en, format: 'text' });
    const tSubtitle = await autoTranslateIfMissing({ es: mergedSubtitle.es, en: mergedSubtitle.en, format: 'text' });
    const tDirector = await autoTranslateIfMissing({ es: mergedDirector.es, en: mergedDirector.en, format: 'text' });
    const tDuration = await autoTranslateIfMissing({ es: mergedDuration.es, en: mergedDuration.en, format: 'text' });
    const tDesc = await autoTranslateIfMissing({ es: mergedDescription.es, en: mergedDescription.en, format: 'text' });
    data.title = tTitle.es;
    data.titleEn = tTitle.en || null;
    data.subtitle = tSubtitle.es || null;
    data.subtitleEn = tSubtitle.en || null;
    data.director = tDirector.es || '—';
    data.directorEn = tDirector.en || null;
    data.duration = tDuration.es || '—';
    data.durationEn = tDuration.en || null;
    data.description = tDesc.es || '—';
    data.descriptionEn = tDesc.en || '';
    if (actors) {
      const castText = await syncFilmActors(prisma, id, actors);
      data.castText = castText;
      data.castTextEn = castText;
    }

    if (Array.isArray(body.gallery)) {
      const urls = body.gallery.map((u) => String(u).trim()).filter(Boolean);
      await prisma.filmImage.deleteMany({ where: { filmId: id } });
      if (urls.length) {
        await prisma.filmImage.createMany({
          data: urls.map((url, sortOrder) => ({ filmId: id, url, sortOrder })),
        });
      }
    }

    const row = await prisma.film.update({
      where: { id },
      data: data as object,
      include: { gallery: { orderBy: { sortOrder: 'asc' } } },
    });
    await purgeAfterMediaOrCatalogUpdate({
      mediaPathsOrUrls: [
        current.thumbnailUrl,
        current.backdropUrl,
        current.videoUrl ?? '',
        typeof body.thumbnailUrl === 'string' ? body.thumbnailUrl : '',
        typeof body.backdropUrl === 'string' ? body.backdropUrl : '',
        body.videoUrl !== undefined ? String(body.videoUrl ?? '') : '',
      ].filter(Boolean),
      filmId: id,
    });
    return NextResponse.json({ item: row });
  } catch {
    return NextResponse.json({ error: 'update_failed' }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  try {
    const before = await prisma.film.findUnique({
      where: { id },
      select: { thumbnailUrl: true, backdropUrl: true, videoUrl: true, region: true, country: true },
    });
    if (!before) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (!canMutateCanonical(auth.user) && !ownsCountryContent(auth.user, before.country)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (!canAccessRegion(auth.user, before.region)) {
      return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
    }
    await prisma.film.delete({ where: { id } });
    await purgeAfterMediaOrCatalogUpdate({
      mediaPathsOrUrls: [
        before?.thumbnailUrl ?? '',
        before?.backdropUrl ?? '',
        before?.videoUrl ?? '',
      ].filter(Boolean),
      filmId: id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'delete_failed' }, { status: 400 });
  }
}

function strOrNull(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  return String(v).trim() || null;
}
