import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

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

  const imageUrl = String(body.imageUrl ?? '').trim();
  if (!imageUrl) return NextResponse.json({ error: 'image_required' }, { status: 400 });

  const linkUrl = String(body.linkUrl ?? '').trim();
  if (linkUrl) {
    try {
      const u = new URL(linkUrl);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') {
        return NextResponse.json({ error: 'invalid_link_protocol' }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: 'invalid_link_url' }, { status: 400 });
    }
  }

  const row = await prisma.homeBanner.create({
    data: {
      imageUrl,
      linkUrl,
      published: body.published !== false,
      bannerOrder: null,
    },
  });

  return NextResponse.json({ item: row });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 });

  await prisma.homeBanner.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}

