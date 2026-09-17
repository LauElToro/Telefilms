import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { autoTranslateIfMissing } from '@/lib/autoTranslate';
import { translateFilmGenresToEnglish } from '@/lib/filmGenresI18n';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string; id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const row = await prisma.film.findUnique({ where: { id } });
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json({ item: row });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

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

  const data: Record<string, unknown> = {};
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
    const g = genres.length ? genres : ['General'];
    data.genresJson = JSON.stringify(g);
    data.genresJsonEn = JSON.stringify(translateFilmGenresToEnglish(g));
  }
  if (body.description != null) data.description = String(body.description).trim();
  if (body.descriptionEn !== undefined) data.descriptionEn = String(body.descriptionEn ?? '').trim();
  if (body.castText !== undefined) data.castText = String(body.castText ?? '').trim();
  if (body.castTextEn !== undefined) data.castTextEn = String(body.castTextEn ?? '').trim();
  if (body.titleEn !== undefined) data.titleEn = strOrNull(body.titleEn);
  if (body.subtitleEn !== undefined) data.subtitleEn = strOrNull(body.subtitleEn);
  if (body.directorEn !== undefined) data.directorEn = strOrNull(body.directorEn);
  if (body.youtubeTrailerId !== undefined) data.youtubeTrailerId = strOrNull(body.youtubeTrailerId);
  if (body.videoUrl !== undefined) data.videoUrl = strOrNull(body.videoUrl);
  if (body.avgRating != null) data.avgRating = Number(body.avgRating);
  if (body.published != null) data.published = Boolean(body.published);
  if (body.publishFrom !== undefined) {
    if (typeof body.publishFrom === 'string' && body.publishFrom) {
      const d = new Date(body.publishFrom);
      data.publishFrom = Number.isFinite(d.getTime()) ? d : null;
    } else {
      data.publishFrom = null;
    }
  }
  if (body.bannerOrder !== undefined) {
    data.bannerOrder =
      body.bannerOrder === null || body.bannerOrder === ''
        ? null
        : Math.round(Number(body.bannerOrder));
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
    const mergedCast = {
      es: typeof data.castText === 'string' ? (data.castText as string) : (current.castText ?? ''),
      en: typeof data.castTextEn === 'string' ? (data.castTextEn as string) : (current.castTextEn ?? ''),
    };

    const tTitle = await autoTranslateIfMissing({ es: mergedTitle.es, en: mergedTitle.en, format: 'text' });
    const tSubtitle = await autoTranslateIfMissing({ es: mergedSubtitle.es, en: mergedSubtitle.en, format: 'text' });
    const tDirector = await autoTranslateIfMissing({ es: mergedDirector.es, en: mergedDirector.en, format: 'text' });
    const tDuration = await autoTranslateIfMissing({ es: mergedDuration.es, en: mergedDuration.en, format: 'text' });
    const tDesc = await autoTranslateIfMissing({ es: mergedDescription.es, en: mergedDescription.en, format: 'text' });
    const tCast = await autoTranslateIfMissing({ es: mergedCast.es, en: mergedCast.en, format: 'text' });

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
    data.castText = tCast.es;
    data.castTextEn = tCast.en;

    const row = await prisma.film.update({
      where: { id },
      data: data as object,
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
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  try {
    const before = await prisma.film.findUnique({
      where: { id },
      select: { thumbnailUrl: true, backdropUrl: true, videoUrl: true },
    });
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
