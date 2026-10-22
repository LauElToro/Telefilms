import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { canMutateCanonical, countryChoicesForUser, resolveAdminRegion } from '@/lib/adminAuth';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { BANNER_SECONDS_MAX, BANNER_SECONDS_MIN, HERO_REGIONAL_MAX } from '@/lib/heroCarousel';
import { regionForCountry } from '@/lib/countries';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

type Parsed = { kind: 'film' | 'banner'; id: string };

function parseEntry(raw: string): Parsed {
  if (raw.startsWith('film:')) return { kind: 'film', id: raw.slice('film:'.length) };
  if (raw.startsWith('banner:')) return { kind: 'banner', id: raw.slice('banner:'.length) };
  // compat: ids viejos sin prefijo = film id
  return { kind: 'film', id: raw };
}

/** `null` = el valor por defecto del sitio. */
function parseSeconds(raw: unknown): number | null | 'invalid' {
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n) || n < BANNER_SECONDS_MIN || n > BANNER_SECONDS_MAX) return 'invalid';
  return n;
}

/**
 * Define el carrusel principal: hasta 5 ids regionales en orden (índice 0 = posición 1) con sus segundos,
 * y el banner 6 de cada país. El resto de películas y banners queda con bannerOrder = null.
 */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'home');
  if (auth.denied) return auth.denied;
  const canonical = canMutateCanonical(auth.user);

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const region = resolveAdminRegion(auth.user, body.region);
  const raw = body.ids;
  const regional = canonical && Array.isArray(raw);
  if (Array.isArray(raw) && !canonical) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const idsRaw = regional ? (raw as unknown[]).map((x) => String(x).trim()).filter(Boolean) : [];
  if (idsRaw.length > HERO_REGIONAL_MAX) {
    return NextResponse.json({ error: 'max_five_banners' }, { status: 400 });
  }
  if (new Set(idsRaw).size !== idsRaw.length) {
    return NextResponse.json({ error: 'duplicate_ids' }, { status: 400 });
  }
  const parsed = idsRaw.map(parseEntry);
  const secondsRaw = Array.isArray(body.seconds) ? (body.seconds as unknown[]) : [];
  const seconds: (number | null)[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const s = parseSeconds(secondsRaw[i]);
    if (s === 'invalid') return NextResponse.json({ error: 'invalid_seconds' }, { status: 400 });
    seconds.push(s);
  }

  const filmIds = parsed.filter((p) => p.kind === 'film').map((p) => p.id);
  const bannerIds = parsed.filter((p) => p.kind === 'banner').map((p) => p.id);
  if (filmIds.length > 0) {
    const found = await prisma.film.count({ where: { id: { in: filmIds }, region, country: null } });
    if (found !== filmIds.length) return NextResponse.json({ error: 'unknown_film_id' }, { status: 400 });
  }
  if (bannerIds.length > 0) {
    const found = await prisma.homeBanner.count({ where: { id: { in: bannerIds }, region, country: null } });
    if (found !== bannerIds.length) return NextResponse.json({ error: 'unknown_banner_id' }, { status: 400 });
  }

  const allowedCountries = new Set<string>(countryChoicesForUser(auth.user).filter((c) => regionForCountry(c) === region));
  const slotsRaw = Array.isArray(body.countrySlots) ? (body.countrySlots as unknown[]) : [];
  const slots: { country: string; entry: Parsed | null; seconds: number | null }[] = [];
  for (const item of slotsRaw) {
    const o = (item ?? {}) as { country?: unknown; id?: unknown; seconds?: unknown };
    const country = String(o.country ?? '').trim().toUpperCase();
    if (!allowedCountries.has(country)) return NextResponse.json({ error: 'invalid_country' }, { status: 400 });
    const s = parseSeconds(o.seconds);
    if (s === 'invalid') return NextResponse.json({ error: 'invalid_seconds' }, { status: 400 });
    const id = typeof o.id === 'string' ? o.id.trim() : '';
    const entry = id ? parseEntry(id) : null;
    if (entry) {
      const where = { id: entry.id, region, OR: [{ country: null }, { country }] };
      const ok =
        entry.kind === 'film' ? await prisma.film.count({ where }) : await prisma.homeBanner.count({ where });
      if (!ok) return NextResponse.json({ error: entry.kind === 'film' ? 'unknown_film_id' : 'unknown_banner_id' }, { status: 400 });
    }
    slots.push({ country, entry, seconds: s });
  }

  try {
    await prisma.$transaction(async (tx) => {
      if (regional) {
        await tx.film.updateMany({
          where: { region, OR: [{ bannerOrder: { not: null } }, { bannerSeconds: { not: null } }] },
          data: { bannerOrder: null, bannerSeconds: null },
        });
        await tx.homeBanner.updateMany({
          where: { region, OR: [{ bannerOrder: { not: null } }, { bannerSeconds: { not: null } }] },
          data: { bannerOrder: null, bannerSeconds: null },
        });
        for (let i = 0; i < parsed.length; i++) {
          const p = parsed[i]!;
          const data = { bannerOrder: i + 1, bannerSeconds: seconds[i] ?? null };
          if (p.kind === 'film') await tx.film.update({ where: { id: p.id }, data });
          else await tx.homeBanner.update({ where: { id: p.id }, data });
        }
      }
      for (const slot of slots) {
        if (!slot.entry) {
          await tx.homeCountrySlot.deleteMany({ where: { country: slot.country } });
          continue;
        }
        const data = {
          filmId: slot.entry.kind === 'film' ? slot.entry.id : null,
          bannerId: slot.entry.kind === 'banner' ? slot.entry.id : null,
          seconds: slot.seconds,
        };
        await tx.homeCountrySlot.upsert({
          where: { country: slot.country },
          create: { country: slot.country, ...data },
          update: data,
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
