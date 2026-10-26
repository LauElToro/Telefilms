import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { canAccessRegion, canMutateCanonical, canSeeCountryContent, resolveContentTarget } from '@/lib/adminAuth';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { autoTranslateIfMissing } from '@/lib/autoTranslate';
import { sanitizePressBodyForSave } from '@/lib/editorialHtml';
import { getPrisma } from '@/lib/prisma';
import { trailerFieldsFromUrl } from '@/lib/youtube';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string; id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const auth = await requireAdminApi(secret, 'press');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const row = await prisma.pressArticle.findUnique({ where: { id } });
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!canAccessRegion(auth.user, row.region) || !canSeeCountryContent(auth.user, row.country)) {
    return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
  }
  return NextResponse.json({ item: row });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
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

  // Traducción automática: para completar el idioma faltante, necesitamos tener ambos lados (ES/EN)
  // o poder leer el estado actual de la fila.
  const current = await prisma.pressArticle.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!canAccessRegion(auth.user, current.region) || !canSeeCountryContent(auth.user, current.country)) {
    return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
  }

  const data: Record<string, unknown> = {};
  if (canMutateCanonical(auth.user) && body.country !== undefined) {
    const target = resolveContentTarget(auth.user, body.country, current.region);
    if (!target.ok) return NextResponse.json({ error: target.error }, { status: 400 });
    data.country = target.country;
    data.region = target.region;
  }
  if (body.title != null) data.title = String(body.title).trim();
  if (body.subtitle != null) data.subtitle = String(body.subtitle).trim();
  if (body.body != null) data.body = sanitizePressBodyForSave(String(body.body));
  if (body.category != null) data.category = String(body.category).trim();
  if (body.author != null) data.author = String(body.author).trim();
  if (body.titleEn != null) data.titleEn = String(body.titleEn).trim();
  if (body.subtitleEn != null) data.subtitleEn = String(body.subtitleEn).trim();
  if (body.bodyEn != null) data.bodyEn = sanitizePressBodyForSave(String(body.bodyEn));
  if (body.categoryEn != null) data.categoryEn = String(body.categoryEn).trim();
  if (body.authorEn != null) data.authorEn = String(body.authorEn).trim();
  if (body.imageUrl != null) data.imageUrl = String(body.imageUrl).trim();
  if (body.authorImageUrl != null) data.authorImageUrl = String(body.authorImageUrl).trim();
  if (body.videoUrl !== undefined) {
    const trailer = trailerFieldsFromUrl(body.videoUrl);
    data.videoUrl = trailer.videoUrl;
    data.youtubeId = trailer.youtubeTrailerId;
  } else if (body.youtubeId !== undefined) {
    data.youtubeId = strOrNull(body.youtubeId);
  }
  if (body.externalUrl !== undefined) data.externalUrl = String(body.externalUrl ?? '').trim();
  if (body.externalUrlEn !== undefined) data.externalUrlEn = String(body.externalUrlEn ?? '').trim();
  if (body.published != null) data.published = Boolean(body.published);
  if (typeof body.publishedAt === 'string' && body.publishedAt) {
    data.publishedAt = new Date(body.publishedAt);
  }
  if (body.featuredOnHome != null) data.featuredOnHome = Boolean(body.featuredOnHome);
  if (body.featuredInCarousel != null) data.featuredInCarousel = Boolean(body.featuredInCarousel);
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

  try {
    const mergedTitle = {
      es: typeof data.title === 'string' ? (data.title as string) : current.title,
      en: typeof data.titleEn === 'string' ? (data.titleEn as string) : current.titleEn,
    };
    const mergedSubtitle = {
      es: typeof data.subtitle === 'string' ? (data.subtitle as string) : current.subtitle,
      en: typeof data.subtitleEn === 'string' ? (data.subtitleEn as string) : current.subtitleEn,
    };
    const mergedBody = {
      es: typeof data.body === 'string' ? (data.body as string) : current.body,
      en: typeof data.bodyEn === 'string' ? (data.bodyEn as string) : current.bodyEn,
    };
    const mergedCategory = {
      es: typeof data.category === 'string' ? (data.category as string) : current.category,
      en: typeof data.categoryEn === 'string' ? (data.categoryEn as string) : current.categoryEn,
    };
    const mergedAuthor = {
      es: typeof data.author === 'string' ? (data.author as string) : current.author,
      en: typeof data.authorEn === 'string' ? (data.authorEn as string) : current.authorEn,
    };

    const tTitle = await autoTranslateIfMissing({ es: mergedTitle.es, en: mergedTitle.en, format: 'text' });
    const tSubtitle = await autoTranslateIfMissing({ es: mergedSubtitle.es, en: mergedSubtitle.en, format: 'text' });
    const tBody = await autoTranslateIfMissing({ es: mergedBody.es, en: mergedBody.en, format: 'html' });
    const tCategory = await autoTranslateIfMissing({ es: mergedCategory.es, en: mergedCategory.en, format: 'text' });
    const tAuthor = await autoTranslateIfMissing({ es: mergedAuthor.es, en: mergedAuthor.en, format: 'text' });

    data.title = tTitle.es;
    data.titleEn = tTitle.en;
    data.subtitle = tSubtitle.es;
    data.subtitleEn = tSubtitle.en;
    data.body = tBody.es;
    data.bodyEn = tBody.en;
    data.category = tCategory.es;
    data.categoryEn = tCategory.en;
    data.author = tAuthor.es;
    data.authorEn = tAuthor.en;

    const row = await prisma.pressArticle.update({
      where: { id },
      data: data as object,
    });
    await purgeAfterMediaOrCatalogUpdate({
      mediaPathsOrUrls: [
        current.imageUrl,
        current.authorImageUrl ?? '',
        current.videoUrl ?? '',
        typeof body.imageUrl === 'string' ? body.imageUrl : '',
        typeof body.authorImageUrl === 'string' ? body.authorImageUrl : '',
        body.videoUrl !== undefined ? String(body.videoUrl ?? '') : '',
      ].filter(Boolean),
      pressId: id,
    });
    return NextResponse.json({ item: row });
  } catch {
    return NextResponse.json({ error: 'update_failed' }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const auth = await requireAdminApi(secret, 'press');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  try {
    const current = await prisma.pressArticle.findUnique({ where: { id }, select: { region: true, country: true } });
    if (!current) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (!canAccessRegion(auth.user, current.region) || !canSeeCountryContent(auth.user, current.country)) {
      return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
    }
    await prisma.pressArticle.delete({ where: { id } });
    await purgeAfterMediaOrCatalogUpdate({ pressId: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'delete_failed' }, { status: 400 });
  }
}

function strOrNull(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  return String(v).trim() || null;
}
