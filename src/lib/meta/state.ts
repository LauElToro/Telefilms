import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { isCountryCode, type CountryCode } from '@/lib/countries';

const COOKIE = 'df_meta_oauth';
const MAX_AGE_S = 60 * 10;

export type MetaOauthState = {
  nonce: string;
  country: CountryCode;
  userId: string;
  adminPath: string;
  redirectUri: string;
  exp: number;
};

function secret(): string {
  const value = process.env.META_TOKEN_SECRET?.trim() || process.env.ADMIN_SESSION_SECRET?.trim();
  if (!value) throw new Error('Falta META_TOKEN_SECRET.');
  return value;
}

function sign(body: string): string {
  return createHmac('sha256', secret()).update(body).digest('base64url');
}

export function newOauthNonce(): string {
  return randomBytes(24).toString('base64url');
}

export function sealOauthState(state: MetaOauthState): string {
  const body = Buffer.from(JSON.stringify(state), 'utf8').toString('base64url');
  return `${body}.${sign(body)}`;
}

export function openOauthState(token: string | undefined): MetaOauthState | null {
  if (!token) return null;
  const i = token.lastIndexOf('.');
  if (i <= 0) return null;
  const body = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as MetaOauthState;
    if (!parsed.nonce || !parsed.userId || !parsed.adminPath || !parsed.redirectUri) return null;
    if (!isCountryCode(parsed.country)) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!/^\/admin\/[^/]+$/.test(parsed.adminPath)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function oauthCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: MAX_AGE_S,
  };
}

export { COOKIE as META_OAUTH_COOKIE };
