import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { canAccessModule } from '@/lib/adminAuth';
import {
  ADMIN_MODULES,
  COUNTRIES,
  FIELD_PERMISSIONS,
  type AdminScope,
} from '@/lib/countries';
import { hashPassword } from '@/lib/password';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

function canManageUsers(scope: AdminScope, targetScope: AdminScope, targetCountry?: string | null) {
  if (scope === 'SUPERADMIN') return true;
  if (scope === 'REGIONAL') {
    return targetScope === 'COUNTRY' && targetCountry !== 'ES';
  }
  if (scope === 'EU') {
    return targetScope === 'COUNTRY' && targetCountry === 'ES';
  }
  return false;
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;
  if (!canAccessModule(auth.user, 'users') && auth.user.scope === 'COUNTRY') {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const rows = await prisma.adminUser.findMany({ orderBy: { createdAt: 'asc' } });
  const items = rows.filter((row) => {
    if (auth.user.scope === 'SUPERADMIN') return true;
    if (auth.user.scope === 'REGIONAL') return row.scope === 'COUNTRY' && row.country !== 'ES';
    if (auth.user.scope === 'EU') return row.scope === 'COUNTRY' && row.country === 'ES';
    return row.id === auth.user.id;
  });
  return NextResponse.json({
    items: items.map(({ passwordHash: _p, ...rest }) => rest),
    me: auth.user,
    fieldPermissions: FIELD_PERMISSIONS,
    modules: ADMIN_MODULES,
    countries: COUNTRIES,
  });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');
  const scope = String(body.scope ?? 'COUNTRY') as AdminScope;
  const country = body.country ? String(body.country).trim().toUpperCase() : null;

  if (!username || password.length < 4) {
    return NextResponse.json({ error: 'invalid_user' }, { status: 400 });
  }
  if (auth.user.scope === 'SUPERADMIN') {
    if (!['SUPERADMIN', 'REGIONAL', 'EU', 'COUNTRY'].includes(scope)) {
      return NextResponse.json({ error: 'invalid_scope' }, { status: 400 });
    }
  } else if (!canManageUsers(auth.user.scope, scope, country)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const modules = Array.isArray(body.modules) ? body.modules.map(String) : ['films', 'press'];
  const fieldPermissions = Array.isArray(body.fieldPermissions)
    ? body.fieldPermissions.map(String)
    : [];

  const row = await prisma.adminUser.create({
    data: {
      username,
      passwordHash: await hashPassword(password),
      scope,
      country: scope === 'COUNTRY' ? country : null,
      modulesJson: JSON.stringify(modules),
      fieldPermissionsJson: JSON.stringify(fieldPermissions),
    },
  });
  const { passwordHash: _p, ...safe } = row;
  return NextResponse.json({ item: safe });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const id = String(body.id ?? '');
  const current = await prisma.adminUser.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (!canManageUsers(auth.user.scope, current.scope as AdminScope, current.country) && auth.user.scope !== 'SUPERADMIN') {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const data: Record<string, unknown> = {};
  if (Array.isArray(body.modules)) data.modulesJson = JSON.stringify(body.modules.map(String));
  if (Array.isArray(body.fieldPermissions)) {
    data.fieldPermissionsJson = JSON.stringify(body.fieldPermissions.map(String));
  }
  if (typeof body.password === 'string' && body.password.length >= 4) {
    data.passwordHash = await hashPassword(body.password);
  }
  const row = await prisma.adminUser.update({ where: { id }, data });
  const { passwordHash: _p, ...safe } = row;
  return NextResponse.json({ item: safe });
}
