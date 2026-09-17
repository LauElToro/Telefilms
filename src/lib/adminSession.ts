import { createHmac, timingSafeEqual as nodeTimingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { getAdminSessionSecret } from '@/lib/adminEnv';
import { toAdminSessionUser, type AdminSessionUser } from '@/lib/adminAuth';
import { getPrisma } from '@/lib/prisma';

const COOKIE = 'df_admin_sess';
const MAX_AGE_S = 60 * 60 * 24 * 7;

type Payload = { v: 2; exp: number; userId: string };

function sign(payloadJson: string): string {
  const secret = getAdminSessionSecret();
  return createHmac('sha256', secret).update(payloadJson).digest('base64url');
}

export function createAdminSessionToken(userId: string): string {
  const payload: Payload = {
    v: 2,
    userId,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_S,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${body}.${sign(body)}`;
}

export function readAdminSessionUserId(token: string | undefined): string | null {
  if (!token || typeof token !== 'string') return null;
  const i = token.lastIndexOf('.');
  if (i <= 0) return null;
  const body = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  if (!nodeTimingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Payload;
    if (p.v !== 2 || typeof p.exp !== 'number' || !p.userId) return null;
    if (p.exp < Math.floor(Date.now() / 1000)) return null;
    return p.userId;
  } catch {
    return null;
  }
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  return Boolean(readAdminSessionUserId(token));
}

export async function setAdminSessionCookie(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, createAdminSessionToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_S,
  });
}

export async function clearAdminSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export async function readAdminSessionCookie(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(COOKIE)?.value;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const user = await getAdminSessionUser();
  return Boolean(user);
}

export async function getAdminSessionUser(): Promise<AdminSessionUser | null> {
  const raw = await readAdminSessionCookie();
  const userId = readAdminSessionUserId(raw);
  if (!userId) return null;
  const prisma = getPrisma();
  if (!prisma) return null;
  const row = await prisma.adminUser.findUnique({ where: { id: userId } });
  return row ? toAdminSessionUser(row) : null;
}
