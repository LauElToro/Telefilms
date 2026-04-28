import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { sanitizePressBodyForSave } from '@/lib/editorialHtml';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string; id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret, id } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const row = await prisma.pressArticle.findUnique({ where: { id } });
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
  if (body.videoUrl !== undefined) data.videoUrl = strOrNull(body.videoUrl);
  if (body.youtubeId !== undefined) data.youtubeId = strOrNull(body.youtubeId);
  if (body.externalUrl !== undefined) data.externalUrl = String(body.externalUrl ?? '').trim();
  if (body.externalUrlEn !== undefined) data.externalUrlEn = String(body.externalUrlEn ?? '').trim();
  if (body.published != null) data.published = Boolean(body.published);
  if (typeof body.publishedAt === 'string' && body.publishedAt) {
    data.publishedAt = new Date(body.publishedAt);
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
    const row = await prisma.pressArticle.update({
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
    await prisma.pressArticle.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'delete_failed' }, { status: 400 });
  }
}

function strOrNull(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  return String(v).trim() || null;
}
