import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { translateFilmGenresToEnglish } from '@/lib/filmGenresI18n';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });
  }

  const rows = await prisma.film.findMany({ orderBy: { updatedAt: 'desc' } });
  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const title = String(body.title ?? '').trim();
  if (!title) return NextResponse.json({ error: 'title_required' }, { status: 400 });

  const genres = Array.isArray(body.genres)
    ? (body.genres as unknown[]).map((g) => String(g).trim()).filter(Boolean)
    : [];
  const g = genres.length ? genres : ['General'];

  try {
    const publishFrom =
      typeof body.publishFrom === 'string' && body.publishFrom
        ? new Date(body.publishFrom)
        : null;
    const row = await prisma.film.create({
      data: {
        title,
        subtitle: strOrUndef(body.subtitle),
        year: num(body.year, new Date().getFullYear()),
        director: String(body.director ?? '').trim() || '—',
        thumbnailUrl: String(body.thumbnailUrl ?? '').trim() || '',
        backdropUrl: String(body.backdropUrl ?? '').trim() || '',
        rating: String(body.rating ?? '—').trim(),
        duration: String(body.duration ?? '—').trim(),
        durationEn: strOrNull(body.durationEn),
        genresJson: JSON.stringify(g),
        genresJsonEn: JSON.stringify(translateFilmGenresToEnglish(g)),
        description: String(body.description ?? '').trim() || '—',
        descriptionEn: String(body.descriptionEn ?? '').trim(),
        castText: String(body.castText ?? '').trim(),
        castTextEn: String(body.castTextEn ?? '').trim(),
        titleEn: strOrNull(body.titleEn),
        subtitleEn: strOrNull(body.subtitleEn),
        directorEn: strOrNull(body.directorEn),
        youtubeTrailerId: strOrUndef(body.youtubeTrailerId),
        videoUrl: strOrUndef(body.videoUrl),
        avgRating: num(body.avgRating, 4.5),
        published: bool(body.published, true),
        publishFrom: publishFrom && Number.isFinite(publishFrom.getTime()) ? publishFrom : null,
        bannerOrder: (() => {
          if (body.bannerOrder === null || body.bannerOrder === '') return null;
          const n = Math.round(Number(body.bannerOrder));
          return Number.isFinite(n) ? n : null;
        })(),
        homeSectionsJson: '[]',
      },
    });
    return NextResponse.json({ item: row });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'create_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

function strOrUndef(v: unknown): string | undefined {
  const s = typeof v === 'string' ? v.trim() : '';
  return s || undefined;
}

function num(v: unknown, d: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function bool(v: unknown, d: boolean): boolean {
  if (typeof v === 'boolean') return v;
  return d;
}

function strOrNull(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  const s = String(v).trim();
  return s || null;
}
