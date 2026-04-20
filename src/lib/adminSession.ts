import { createHmac, timingSafeEqual as nodeTimingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { getAdminSessionSecret } from '@/lib/adminEnv';

const COOKIE = 'tf_admin_sess';
const MAX_AGE_S = 60 * 60 * 24 * 7; // 7 días

type Payload = { v: 1; exp: number };

function sign(payloadJson: string): string {
  const secret = getAdminSessionSecret();
  return createHmac('sha256', secret).update(payloadJson).digest('base64url');
}

export function createAdminSessionToken(): string {
  const payload: Payload = {
    v: 1,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_S,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = sign(body);
  return `${body}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const i = token.lastIndexOf('.');
  if (i <= 0) return false;
  const body = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!nodeTimingSafeEqual(a, b)) return false;
  try {
    const json = Buffer.from(body, 'base64url').toString('utf8');
    const p = JSON.parse(json) as Payload;
    if (p.v !== 1 || typeof p.exp !== 'number') return false;
    if (p.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function setAdminSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE, createAdminSessionToken(), {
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
  const raw = await readAdminSessionCookie();
  return verifyAdminSessionToken(raw);
}
