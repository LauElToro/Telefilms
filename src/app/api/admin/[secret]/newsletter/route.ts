import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { requireAdminApi } from '@/lib/adminApiGuard';
import type { AdminSessionUser } from '@/lib/adminAuth';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

const PAGE_SIZE = 50;

function scopeWhere(user: AdminSessionUser): Prisma.NewsletterLeadWhereInput {
  if (user.scope === 'SUPERADMIN') return {};
  if (user.scope === 'EU') return { country: 'ES' };
  if (user.scope === 'REGIONAL') return { country: { not: 'ES' } };
  return { country: user.country ?? '__none__' };
}

function buildWhere(user: AdminSessionUser, req: NextRequest): Prisma.NewsletterLeadWhereInput {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim();
  const country = (req.nextUrl.searchParams.get('country') ?? '').trim().toUpperCase();
  return {
    AND: [
      scopeWhere(user),
      country ? { country } : {},
      q
        ? {
            OR: [
              { email: { contains: q, mode: 'insensitive' } },
              { name: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {},
    ],
  };
}

function csvCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'newsletter');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const where = buildWhere(auth.user, req);

  if (req.nextUrl.searchParams.get('format') === 'csv') {
    const rows = await prisma.newsletterLead.findMany({ where, orderBy: { createdAt: 'desc' } });
    const lines = [
      ['email', 'nombre', 'pais', 'edad', 'fecha'].join(','),
      ...rows.map((r) =>
        [r.email, r.name, r.country, r.age, r.createdAt.toISOString().slice(0, 10)].map(csvCell).join(','),
      ),
    ];
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(`\uFEFF${lines.join('\n')}`, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="newsletter-${stamp}.csv"`,
      },
    });
  }

  const page = Math.max(1, Math.round(Number(req.nextUrl.searchParams.get('page')) || 1));
  const [total, items, byCountry] = await Promise.all([
    prisma.newsletterLead.count({ where }),
    prisma.newsletterLead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.newsletterLead.groupBy({
      by: ['country'],
      where: scopeWhere(auth.user),
      _count: { _all: true },
    }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
    countries: byCountry
      .map((c) => ({ country: c.country, count: c._count._all }))
      .sort((a, b) => b.count - a.count),
  });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret, 'newsletter');
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const id = req.nextUrl.searchParams.get('id') ?? '';
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 });

  const res = await prisma.newsletterLead.deleteMany({ where: { AND: [{ id }, scopeWhere(auth.user)] } });
  if (!res.count) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
