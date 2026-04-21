import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { getPrisma } from '@/lib/prisma';
import { isHomeSectionId } from '@/constants/homeSections';

function homeSectionsJsonFromBody(v: unknown): string {
  if (!Array.isArray(v)) return '[]';
  const ids = [...new Set(v.map((x) => String(x).trim()).filter(isHomeSectionId))];
  return JSON.stringify(ids);
}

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
  if (body.genres != null && Array.isArray(body.genres)) {
    const genres = (body.genres as unknown[]).map((g) => String(g).trim()).filter(Boolean);
    data.genresJson = JSON.stringify(genres.length ? genres : ['General']);
  }
  if (body.description != null) data.description = String(body.description).trim();
  if (body.castText !== undefined) data.castText = String(body.castText ?? '').trim();
  if (body.youtubeTrailerId !== undefined) data.youtubeTrailerId = strOrNull(body.youtubeTrailerId);
  if (body.videoUrl !== undefined) data.videoUrl = strOrNull(body.videoUrl);
  if (body.avgRating != null) data.avgRating = Number(body.avgRating);
  if (body.published != null) data.published = Boolean(body.published);
  if (body.bannerOrder !== undefined) {
    data.bannerOrder =
      body.bannerOrder === null || body.bannerOrder === ''
        ? null
        : Math.round(Number(body.bannerOrder));
  }
  if (body.homeSections !== undefined) {
    data.homeSectionsJson = homeSectionsJsonFromBody(body.homeSections);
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
