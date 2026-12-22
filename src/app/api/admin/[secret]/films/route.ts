import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { adminContentWhere, canMutateCanonical, resolveContentTarget } from '@/lib/adminAuth';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { autoTranslateIfMissing } from '@/lib/autoTranslate';
import { normalizeFilmGenres, translateFilmGenresToEnglish } from '@/lib/filmGenresI18n';
import { getPrisma } from '@/lib/prisma';
import { homeSectionsJsonWithFeatured } from '@/lib/cms/homeFeatured';
import { parseActorInputs, syncFilmActors } from '@/lib/actors';
import { trailerFieldsFromUrl } from '@/lib/youtube';
import { parseTicketLinks, releaseDateFromInput } from '@/lib/tickets';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });
  }

  const rows = await prisma.film.findMany({
    where: adminContentWhere(auth.user),
    include:
      auth.user.scope === 'COUNTRY' && auth.user.country
        ? { countryOverrides: { where: { country: auth.user.country } } }
        : undefined,
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json({ items: rows, me: auth.user });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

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

  const target = resolveContentTarget(auth.user, body.country, body.region);
  if (!target.ok) return NextResponse.json({ error: target.error }, { status: 400 });
  const canonical = canMutateCanonical(auth.user);

  const title = String(body.title ?? '').trim();
  if (!title) return NextResponse.json({ error: 'title_required' }, { status: 400 });

  const genres = Array.isArray(body.genres)
    ? (body.genres as unknown[]).map((g) => String(g).trim()).filter(Boolean)
    : [];
  const g = normalizeFilmGenres(genres.length ? genres : ['General']);

  try {
    const titleEnAuto = await autoTranslateIfMissing({
      es: title,
      en: String(body.titleEn ?? '').trim(),
      format: 'text',
    });
    const subtitleAuto = await autoTranslateIfMissing({
      es: String(body.subtitle ?? '').trim(),
      en: String(body.subtitleEn ?? '').trim(),
      format: 'text',
    });
    const directorAuto = await autoTranslateIfMissing({
      es: String(body.director ?? '').trim() || '—',
      en: String(body.directorEn ?? '').trim(),
      format: 'text',
    });
    const durationAuto = await autoTranslateIfMissing({
      es: String(body.duration ?? '—').trim(),
      en: String(body.durationEn ?? '').trim(),
      format: 'text',
    });
    const descriptionAuto = await autoTranslateIfMissing({
      es: String(body.description ?? '').trim() || '—',
      en: String(body.descriptionEn ?? '').trim(),
      format: 'text',
    });
    const actors = parseActorInputs(body.actors);
    const castText = actors
      ? actors.map((a) => a.name).join(', ')
      : String(body.castText ?? '').trim();
    const trailer = trailerFieldsFromUrl(body.videoUrl);

    const publishFrom =
      typeof body.publishFrom === 'string' && body.publishFrom
        ? new Date(body.publishFrom)
        : null;
    const row = await prisma.film.create({
      data: {
        title: titleEnAuto.es,
        subtitle: subtitleAuto.es ? subtitleAuto.es : undefined,
        year: num(body.year, new Date().getFullYear()),
        director: directorAuto.es || '—',
        thumbnailUrl: String(body.thumbnailUrl ?? '').trim() || '',
        backdropUrl: String(body.backdropUrl ?? '').trim() || '',
        rating: String(body.rating ?? '—').trim(),
        duration: durationAuto.es || '—',
        durationEn: durationAuto.en || null,
        genresJson: JSON.stringify(g),
        genresJsonEn: JSON.stringify(translateFilmGenresToEnglish(g)),
        description: descriptionAuto.es || '—',
        descriptionEn: descriptionAuto.en,
        castText,
        castTextEn: actors ? castText : String(body.castTextEn ?? '').trim() || castText,
        titleEn: titleEnAuto.en || null,
        subtitleEn: subtitleAuto.en || null,
        directorEn: directorAuto.en || null,
        youtubeTrailerId: trailer.youtubeTrailerId,
        videoUrl: trailer.videoUrl,
        avgRating: num(body.avgRating, 4.5),
        published: bool(body.published, true),
        publishFrom: publishFrom && Number.isFinite(publishFrom.getTime()) ? publishFrom : null,
        bannerOrder: (() => {
          if (!canonical || body.bannerOrder == null || body.bannerOrder === '') return null;
          const n = Math.round(Number(body.bannerOrder));
          return Number.isFinite(n) ? n : null;
        })(),
        homeSectionsJson: homeSectionsJsonWithFeatured('[]', body.featuredOnHome === true),
        region: target.region,
        country: target.country,
        releaseDate: releaseDateFromInput(body.releaseDate),
        ticketsJson: JSON.stringify(parseTicketLinks(body.tickets) ?? []),
        publishTo:
          typeof body.publishTo === 'string' && body.publishTo
            ? new Date(body.publishTo)
            : null,
      },
    });
    if (Array.isArray(body.gallery)) {
      const urls = body.gallery.map((u) => String(u).trim()).filter(Boolean);
      if (urls.length) {
        await prisma.filmImage.createMany({
          data: urls.map((url, sortOrder) => ({ filmId: row.id, url, sortOrder })),
        });
      }
    }
    if (actors?.length) {
      const synced = await syncFilmActors(prisma, row.id, actors);
      if (synced !== castText) {
        await prisma.film.update({
          where: { id: row.id },
          data: { castText: synced, castTextEn: synced },
        });
      }
    }
    await purgeAfterMediaOrCatalogUpdate({
      mediaPathsOrUrls: [
        String(body.thumbnailUrl ?? '').trim(),
        String(body.backdropUrl ?? '').trim(),
        strOrUndef(body.videoUrl) ?? '',
      ].filter(Boolean),
      filmId: row.id,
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
