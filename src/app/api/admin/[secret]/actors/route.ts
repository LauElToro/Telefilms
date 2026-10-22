import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { canMutateCanonical } from '@/lib/adminAuth';
import { actorNameKey, cleanActorName, recomputeFilmsCast } from '@/lib/actors';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

function parsePhotoUrl(raw: unknown): { ok: true; value: string } | { ok: false } {
  const value = String(raw ?? '').trim();
  if (!value) return { ok: true, value: '' };
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('..')) return { ok: true, value };
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:' ? { ok: true, value } : { ok: false };
  } catch {
    return { ok: false };
  }
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const q = actorNameKey(req.nextUrl.searchParams.get('q') ?? '');
  const limit = Math.min(50, Math.max(1, Number(req.nextUrl.searchParams.get('limit')) || 12));

  const rows = await prisma.actor.findMany({
    where: q ? { nameKey: { contains: q } } : {},
    include: { _count: { select: { films: true } } },
    orderBy: [{ films: { _count: 'desc' } }, { name: 'asc' }],
    take: q ? 200 : limit,
  });

  const items = rows
    .map((a) => ({ id: a.id, name: a.name, photoUrl: a.photoUrl, films: a._count.films }))
    .sort((a, b) => {
      if (!q) return 0;
      const ap = actorNameKey(a.name).startsWith(q) ? 0 : 1;
      const bp = actorNameKey(b.name).startsWith(q) ? 0 : 1;
      return ap - bp || b.films - a.films || a.name.localeCompare(b.name);
    })
    .slice(0, limit);

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: { name?: unknown; photoUrl?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const name = cleanActorName(String(body.name ?? ''));
  if (!name) return NextResponse.json({ error: 'name_required' }, { status: 400 });
  const photo = parsePhotoUrl(canMutateCanonical(auth.user) ? body.photoUrl : '');
  if (!photo.ok) return NextResponse.json({ error: 'invalid_photo_url' }, { status: 400 });

  const nameKey = actorNameKey(name);
  const existing = await prisma.actor.findUnique({ where: { nameKey } });
  if (existing) return NextResponse.json({ item: existing, created: false });

  const item = await prisma.actor.upsert({
    where: { nameKey },
    update: {},
    create: { name, nameKey, photoUrl: photo.value },
  });
  return NextResponse.json({ item, created: true });
}

/** Cambia nombre y/o foto. El nombre nuevo se propaga al reparto de sus películas. */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;
  if (!canMutateCanonical(auth.user)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: { id?: unknown; name?: unknown; photoUrl?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const id = String(body.id ?? '').trim();
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 });
  const current = await prisma.actor.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const data: { name?: string; nameKey?: string; photoUrl?: string } = {};
  if (body.name !== undefined) {
    const name = cleanActorName(String(body.name ?? ''));
    if (!name) return NextResponse.json({ error: 'name_required' }, { status: 400 });
    const nameKey = actorNameKey(name);
    if (nameKey !== current.nameKey) {
      const taken = await prisma.actor.findUnique({ where: { nameKey }, select: { id: true } });
      if (taken) return NextResponse.json({ error: 'name_taken' }, { status: 409 });
    }
    data.name = name;
    data.nameKey = nameKey;
  }
  if (body.photoUrl !== undefined) {
    const photo = parsePhotoUrl(body.photoUrl);
    if (!photo.ok) return NextResponse.json({ error: 'invalid_photo_url' }, { status: 400 });
    data.photoUrl = photo.value;
  }

  const item = await prisma.actor.update({
    where: { id },
    data,
    include: { _count: { select: { films: true } } },
  });
  if (data.name && data.name !== current.name) {
    const links = await prisma.filmActor.findMany({ where: { actorId: id }, select: { filmId: true } });
    await recomputeFilmsCast(prisma, links.map((l) => l.filmId));
  }
  await purgeAfterMediaOrCatalogUpdate({ mediaPathsOrUrls: [current.photoUrl, item.photoUrl].filter(Boolean) });
  return NextResponse.json({
    item: { id: item.id, name: item.name, photoUrl: item.photoUrl, films: item._count.films, updatedAt: item.updatedAt },
  });
}

/** Solo se borran actores sin películas, para no tocar el reparto de ninguna ficha. */
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'films');
  if (auth.denied) return auth.denied;
  if (!canMutateCanonical(auth.user)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 });
  const films = await prisma.filmActor.count({ where: { actorId: id } });
  if (films > 0) return NextResponse.json({ error: 'actor_in_use' }, { status: 409 });
  await prisma.actor.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
