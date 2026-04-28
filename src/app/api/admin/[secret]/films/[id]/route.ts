import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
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
    const row = await prisma.film.update({
      where: { id },
      data: data as object,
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
    await prisma.film.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'delete_failed' }, { status: 400 });
  }
}

function strOrNull(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  return String(v).trim() || null;
}
