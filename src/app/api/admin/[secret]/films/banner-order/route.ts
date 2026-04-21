import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

/**
 * Define el carrusel principal: hasta 5 ids en orden (índice 0 = posición 1 en banner).
 * El resto de películas queda con bannerOrder = null.
 */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const raw = (body as { ids?: unknown }).ids;
  if (!Array.isArray(raw)) {
    return NextResponse.json({ error: 'ids_array_required' }, { status: 400 });
  }

  const ids = raw.map((x) => String(x).trim()).filter(Boolean);
  if (ids.length > 5) {
    return NextResponse.json({ error: 'max_five_banners' }, { status: 400 });
  }

  const uniq = [...new Set(ids)];
  if (uniq.length !== ids.length) {
    return NextResponse.json({ error: 'duplicate_ids' }, { status: 400 });
  }

  if (uniq.length > 0) {
    const found = await prisma.film.findMany({
      where: { id: { in: uniq } },
      select: { id: true },
    });
    if (found.length !== uniq.length) {
      return NextResponse.json({ error: 'unknown_film_id' }, { status: 400 });
    }
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.film.updateMany({
        where: {},
        data: { bannerOrder: null },
      });
      for (let i = 0; i < uniq.length; i++) {
        await tx.film.update({
          where: { id: uniq[i] },
          data: { bannerOrder: i + 1 },
        });
      }
    });
    return NextResponse.json({ ok: true, count: uniq.length });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'update_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
