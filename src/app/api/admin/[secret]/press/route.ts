import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { sanitizePressBodyForSave } from '@/lib/editorialHtml';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const rows = await prisma.pressArticle.findMany({ orderBy: { updatedAt: 'desc' } });
  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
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

  const title = String(body.title ?? '').trim();
  if (!title) return NextResponse.json({ error: 'title_required' }, { status: 400 });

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
    const row = await prisma.pressArticle.create({
      data: {
        title,
        subtitle: String(body.subtitle ?? '').trim() || '—',
        body: sanitizePressBodyForSave(String(body.body ?? '')),
        category: String(body.category ?? '').trim() || 'Prensa',
        author: String(body.author ?? '').trim(),
        titleEn: String(body.titleEn ?? '').trim(),
        subtitleEn: String(body.subtitleEn ?? '').trim(),
        bodyEn: sanitizePressBodyForSave(String(body.bodyEn ?? '')),
        categoryEn: String(body.categoryEn ?? '').trim(),
        authorEn: String(body.authorEn ?? '').trim(),
        authorImageUrl: String(body.authorImageUrl ?? '').trim(),
        publishedAt,
        publishFrom: publishFrom && Number.isFinite(publishFrom.getTime()) ? publishFrom : null,
        imageUrl: String(body.imageUrl ?? '').trim() || '',
        externalUrl,
        externalUrlEn,
        videoUrl: null,
        youtubeId: null,
        published: body.published !== false,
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
