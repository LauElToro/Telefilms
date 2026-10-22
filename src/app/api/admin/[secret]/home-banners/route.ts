import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import {
  canAccessRegion,
  canMutateCanonical,
  canSeeCountryContent,
  ownsCountryContent,
  resolveContentTarget,
  type AdminSessionUser,
} from '@/lib/adminAuth';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

function parseOptionalMediaUrl(
  raw: unknown,
): { ok: true; value: string } | { ok: false; error: string } {
  const value = String(raw ?? '').trim();
  if (!value) return { ok: true, value: '' };
  if (value.startsWith('/uploads/') && !value.includes('..')) return { ok: true, value };
  try {
    const u = new URL(value);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return { ok: false, error: 'invalid_video_protocol' };
    }
    return { ok: true, value };
  } catch {
    return { ok: false, error: 'invalid_video_url' };
  }
}

/** Acepta links del propio sitio (`/AR/film/…`) o externos con http(s). */
function parseLinkUrl(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  const value = String(raw ?? '').trim();
  if (!value) return { ok: true, value: '' };
  if (value.startsWith('/') && !value.startsWith('//')) return { ok: true, value };
  try {
    const u = new URL(value);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false, error: 'invalid_link_protocol' };
    return { ok: true, value };
  } catch {
    return { ok: false, error: 'invalid_link_url' };
  }
}

/** Los equipos regionales gestionan todos los banners; un país, solo los propios. */
async function requireBannerEditor(
  secret: string,
): Promise<{ denied: NextResponse; user?: undefined } | { denied: null; user: AdminSessionUser }> {
  const auth = await requireAdminApi(secret, 'home');
  if (auth.denied) return auth;
  if (!canMutateCanonical(auth.user) && !(auth.user.scope === 'COUNTRY' && auth.user.country)) {
    return { denied: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  }
  return auth;
}

function canEditBanner(user: AdminSessionUser, banner: { region: string; country: string | null }): boolean {
  if (canMutateCanonical(user)) return canAccessRegion(user, banner.region) && canSeeCountryContent(user, banner.country);
  return ownsCountryContent(user, banner.country);
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireBannerEditor(secret);
  if (auth.denied) return auth.denied;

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

  const videoParsed = parseOptionalMediaUrl(body.videoUrl);
  if (!videoParsed.ok) return NextResponse.json({ error: videoParsed.error }, { status: 400 });

  const link = parseLinkUrl(body.linkUrl);
  if (!link.ok) return NextResponse.json({ error: link.error }, { status: 400 });

  const target = resolveContentTarget(auth.user, body.country, body.region);
  if (!target.ok) return NextResponse.json({ error: target.error }, { status: 400 });

  const title = String(body.title ?? '').trim();
  const subtitle = String(body.subtitle ?? '').trim();
  const yearRaw = String(body.year ?? '').trim();
  const year = yearRaw ? Number.parseInt(yearRaw, 10) : NaN;
  if (yearRaw && (!Number.isFinite(year) || year < 1800 || year > 2100)) {
    return NextResponse.json({ error: 'invalid_year' }, { status: 400 });
  }

  const row = await prisma.homeBanner.create({
    data: {
      imageUrl,
      videoUrl: videoParsed.value || null,
      linkUrl: link.value,
      title,
      subtitle,
      year: yearRaw ? year : null,
      published: body.published !== false,
      bannerOrder: null,
      region: target.region,
      country: target.country,
      publishFrom: parseDate(body.publishFrom),
      publishTo: parseDate(body.publishTo),
    },
  });

  await purgeAfterMediaOrCatalogUpdate({
    mediaPathsOrUrls: [row.imageUrl, row.videoUrl ?? ''].filter(Boolean),
  });
  return NextResponse.json({ item: row });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireBannerEditor(secret);
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const id = String(body.id ?? '').trim();
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 });
  const current = await prisma.homeBanner.findUnique({ where: { id }, select: { region: true, country: true } });
  if (!current) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!canEditBanner(auth.user, current)) {
    return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
  }

  const patch: Record<string, unknown> = {};

  if ('imageUrl' in body) {
    const imageUrl = String(body.imageUrl ?? '').trim();
    if (!imageUrl) return NextResponse.json({ error: 'image_required' }, { status: 400 });
    patch.imageUrl = imageUrl;
  }

  if ('videoUrl' in body) {
    const videoParsed = parseOptionalMediaUrl(body.videoUrl);
    if (!videoParsed.ok) return NextResponse.json({ error: videoParsed.error }, { status: 400 });
    patch.videoUrl = videoParsed.value || null;
  }

  if ('linkUrl' in body) {
    const link = parseLinkUrl(body.linkUrl);
    if (!link.ok) return NextResponse.json({ error: link.error }, { status: 400 });
    patch.linkUrl = link.value;
  }

  if ('country' in body && canMutateCanonical(auth.user)) {
    const target = resolveContentTarget(auth.user, body.country, current.region);
    if (!target.ok) return NextResponse.json({ error: target.error }, { status: 400 });
    patch.country = target.country;
    patch.region = target.region;
    if (target.country) {
      patch.bannerOrder = null;
      patch.bannerSeconds = null;
    }
  }

  if ('title' in body) patch.title = String(body.title ?? '').trim();
  if ('subtitle' in body) patch.subtitle = String(body.subtitle ?? '').trim();

  if ('year' in body) {
    const yearRaw = String(body.year ?? '').trim();
    const year = yearRaw ? Number.parseInt(yearRaw, 10) : NaN;
    if (yearRaw && (!Number.isFinite(year) || year < 1800 || year > 2100)) {
      return NextResponse.json({ error: 'invalid_year' }, { status: 400 });
    }
    patch.year = yearRaw ? year : null;
  }

  if ('published' in body) patch.published = body.published !== false;
  if ('publishFrom' in body) patch.publishFrom = parseDate(body.publishFrom);
  if ('publishTo' in body) patch.publishTo = parseDate(body.publishTo);

  const row = await prisma.homeBanner.update({ where: { id }, data: patch }).catch(() => null);
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (row.country) {
    await prisma.homeCountrySlot.updateMany({
      where: { bannerId: row.id, country: { not: row.country } },
      data: { bannerId: null },
    });
  }
  await purgeAfterMediaOrCatalogUpdate({
    mediaPathsOrUrls: [row.imageUrl, row.videoUrl ?? ''].filter(Boolean),
  });
  return NextResponse.json({ item: row });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireBannerEditor(secret);
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 });
  const current = await prisma.homeBanner.findUnique({ where: { id }, select: { region: true, country: true } });
  if (!current) return NextResponse.json({ ok: true });
  if (!canEditBanner(auth.user, current)) {
    return NextResponse.json({ error: 'forbidden_region' }, { status: 403 });
  }

  await prisma.homeBanner.delete({ where: { id } }).catch(() => null);
  await purgeAfterMediaOrCatalogUpdate({});
  return NextResponse.json({ ok: true });
}

function parseDate(raw: unknown): Date | null {
  if (typeof raw !== 'string' || !raw) return null;
  const d = new Date(raw);
  return Number.isFinite(d.getTime()) ? d : null;
}
