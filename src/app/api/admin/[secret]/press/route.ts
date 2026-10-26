import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { adminContentWhere, resolveContentTarget } from '@/lib/adminAuth';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { autoTranslateIfMissing } from '@/lib/autoTranslate';
import { sanitizePressBodyForSave } from '@/lib/editorialHtml';
import { getPrisma } from '@/lib/prisma';
import { trailerFieldsFromUrl } from '@/lib/youtube';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'press');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const rows = await prisma.pressArticle.findMany({
    where: adminContentWhere(auth.user),
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'press');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const title = String(body.title ?? '').trim();
  if (!title) return NextResponse.json({ error: 'title_required' }, { status: 400 });

  const target = resolveContentTarget(auth.user, body.country, body.region);
  if (!target.ok) return NextResponse.json({ error: target.error }, { status: 400 });

  const publishedAt =
    typeof body.publishedAt === 'string' && body.publishedAt
      ? new Date(body.publishedAt)
      : new Date();

  const publishFrom =
    typeof body.publishFrom === 'string' && body.publishFrom
      ? new Date(body.publishFrom)
      : null;

  const externalUrl = String(body.externalUrl ?? '').trim();
  const externalUrlEn = String(body.externalUrlEn ?? '').trim();

  try {
    const tTitle = await autoTranslateIfMissing({
      es: title,
      en: String(body.titleEn ?? '').trim(),
      format: 'text',
    });
    const tSubtitle = await autoTranslateIfMissing({
      es: String(body.subtitle ?? '').trim() || '—',
      en: String(body.subtitleEn ?? '').trim(),
      format: 'text',
    });
    const tBody = await autoTranslateIfMissing({
      es: sanitizePressBodyForSave(String(body.body ?? '')),
      en: sanitizePressBodyForSave(String(body.bodyEn ?? '')),
      format: 'html',
    });
    const tCategory = await autoTranslateIfMissing({
      es: String(body.category ?? '').trim() || 'Prensa',
      en: String(body.categoryEn ?? '').trim(),
      format: 'text',
    });
    const tAuthor = await autoTranslateIfMissing({
      es: String(body.author ?? '').trim(),
      en: String(body.authorEn ?? '').trim(),
      format: 'text',
    });

    const trailer = trailerFieldsFromUrl(body.videoUrl);
    const row = await prisma.pressArticle.create({
      data: {
        title: tTitle.es,
        subtitle: tSubtitle.es || '—',
        body: tBody.es,
        category: tCategory.es || 'Prensa',
        author: tAuthor.es,
        titleEn: tTitle.en,
        subtitleEn: tSubtitle.en,
        bodyEn: tBody.en,
        categoryEn: tCategory.en,
        authorEn: tAuthor.en,
        authorImageUrl: String(body.authorImageUrl ?? '').trim(),
        publishedAt,
        publishFrom: publishFrom && Number.isFinite(publishFrom.getTime()) ? publishFrom : null,
        imageUrl: String(body.imageUrl ?? '').trim() || '',
        externalUrl,
        externalUrlEn,
        videoUrl: trailer.videoUrl,
        youtubeId: trailer.youtubeTrailerId,
        published: body.published !== false,
        featuredOnHome: body.featuredOnHome === true,
        featuredInCarousel: body.featuredInCarousel === true,
        publishTo:
          typeof body.publishTo === 'string' && body.publishTo
            ? new Date(body.publishTo)
            : null,
        region: target.region,
        country: target.country,
      },
    });
    await purgeAfterMediaOrCatalogUpdate({
      mediaPathsOrUrls: [row.imageUrl, row.authorImageUrl ?? '', row.videoUrl ?? ''].filter(Boolean),
      pressId: row.id,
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
