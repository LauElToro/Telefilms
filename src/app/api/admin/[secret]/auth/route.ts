import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_MODULES, FIELD_PERMISSIONS } from '@/lib/countries';
import { getAdminCredentials, isAdminPathSecretValid } from '@/lib/adminEnv';
import { toAdminSessionUser } from '@/lib/adminAuth';
import {
  clearAdminSessionCookie,
  getAdminSessionUser,
  setAdminSessionCookie,
} from '@/lib/adminSession';
import { hashPassword, verifyPassword } from '@/lib/password';
import { getPrisma } from '@/lib/prisma';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

async function ensureBootstrapAdmin() {
  const prisma = getPrisma();
  const creds = getAdminCredentials();
  if (!prisma || !creds) return;
  const count = await prisma.adminUser.count();
  if (count > 0) return;
  await prisma.adminUser.create({
    data: {
      username: creds.user,
      passwordHash: await hashPassword(creds.pass),
      scope: 'SUPERADMIN',
      modulesJson: JSON.stringify([...ADMIN_MODULES]),
      fieldPermissionsJson: JSON.stringify([...FIELD_PERMISSIONS]),
    },
  });
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  const user = await getAdminSessionUser();
  return NextResponse.json({ ok: Boolean(user), user });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });
  }

  await ensureBootstrapAdmin();

  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');
  const row = await prisma.adminUser.findUnique({ where: { username } });
  if (!row || !(await verifyPassword(password, row.passwordHash))) {
    return NextResponse.json({ error: 'invalid_credentials' }, { status: 401 });
  }

  await setAdminSessionCookie(row.id);
  return NextResponse.json({ ok: true, user: toAdminSessionUser(row) });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
