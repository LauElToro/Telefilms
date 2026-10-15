import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { canMutateCanonical, resolveAdminRegion } from '@/lib/adminAuth';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

/**
 * Define el carrusel principal: hasta 5 ids en orden (índice 0 = posición 1 en banner).
 * El resto de películas y banners queda con bannerOrder = null.
 */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'home');
  if (auth.denied) return auth.denied;
  if (!canMutateCanonical(auth.user)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const region = resolveAdminRegion(auth.user, (body as { region?: unknown }).region);
  const raw = (body as { ids?: unknown }).ids;
  if (!Array.isArray(raw)) {
    return NextResponse.json({ error: 'ids_array_required' }, { status: 400 });
  }

  const idsRaw = raw.map((x) => String(x).trim()).filter(Boolean);
  if (idsRaw.length > 5) {
    return NextResponse.json({ error: 'max_five_banners' }, { status: 400 });
  }

  const uniq = [...new Set(idsRaw)];
  if (uniq.length !== idsRaw.length) {
    return NextResponse.json({ error: 'duplicate_ids' }, { status: 400 });
  }

  const parsed = uniq.map((x) => {
    if (x.startsWith('film:')) return { kind: 'film' as const, id: x.slice('film:'.length) };
    if (x.startsWith('banner:')) return { kind: 'banner' as const, id: x.slice('banner:'.length) };
    // compat: ids viejos sin prefijo = film id
    return { kind: 'film' as const, id: x };
  });

  const filmIds = parsed.filter((p) => p.kind === 'film').map((p) => p.id);
  const bannerIds = parsed.filter((p) => p.kind === 'banner').map((p) => p.id);

  if (filmIds.length > 0) {
    const found = await prisma.film.findMany({
      where: { id: { in: filmIds }, region },
      select: { id: true },
    });
    if (found.length !== filmIds.length) {
      return NextResponse.json({ error: 'unknown_film_id' }, { status: 400 });
    }
  }

  if (bannerIds.length > 0) {
    const found = await prisma.homeBanner.findMany({
      where: { id: { in: bannerIds }, region },
      select: { id: true },
    });
    if (found.length !== bannerIds.length) {
      return NextResponse.json({ error: 'unknown_banner_id' }, { status: 400 });
    }
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.film.updateMany({
        where: { region, bannerOrder: { not: null } },
        data: { bannerOrder: null },
      });
      await tx.homeBanner.updateMany({
        where: { region, bannerOrder: { not: null } },
        data: { bannerOrder: null },
      });
      for (let i = 0; i < parsed.length; i++) {
        const p = parsed[i]!;
        if (p.kind === 'film') {
          await tx.film.update({
            where: { id: p.id },
            data: { bannerOrder: i + 1 },
          });
          continue;
        }
        await tx.homeBanner.update({
          where: { id: p.id },
          data: { bannerOrder: i + 1 },
        });
      }
    });
    await purgeAfterMediaOrCatalogUpdate({});
    return NextResponse.json({ ok: true, count: parsed.length, region });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'update_failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
