import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { actorNameKey, cleanActorName } from '@/lib/actors';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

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
    .map((a) => ({ id: a.id, name: a.name, films: a._count.films }))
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

  let body: { name?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const name = cleanActorName(String(body.name ?? ''));
  if (!name) return NextResponse.json({ error: 'name_required' }, { status: 400 });

  const nameKey = actorNameKey(name);
  const existing = await prisma.actor.findUnique({ where: { nameKey } });
  if (existing) return NextResponse.json({ item: existing, created: false });

  const item = await prisma.actor.upsert({
    where: { nameKey },
    update: {},
    create: { name, nameKey },
  });
  return NextResponse.json({ item, created: true });
}
