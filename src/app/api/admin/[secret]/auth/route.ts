import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminCredentials,
  isAdminPathSecretValid,
} from '@/lib/adminEnv';
import {
  clearAdminSessionCookie,
  setAdminSessionCookie,
  verifyAdminSessionToken,
  readAdminSessionCookie,
} from '@/lib/adminSession';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  const raw = await readAdminSessionCookie();
  return NextResponse.json({ ok: verifyAdminSessionToken(raw) });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const creds = getAdminCredentials();
  if (!creds) {
    return NextResponse.json(
      { error: 'server_misconfigured', hint: 'ADMIN_USERNAME / ADMIN_PASSWORD' },
      { status: 503 },
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  if (body.username !== creds.user || body.password !== creds.pass) {
    return NextResponse.json({ error: 'invalid_credentials' }, { status: 401 });
  }

  await setAdminSessionCookie();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
