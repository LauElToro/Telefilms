import { getSiteUrl } from '@/lib/site';

/** Versión de Graph vigente para esta app. v21 ya venció en octubre de 2026. */
export const GRAPH_VERSION = 'v23.0';

export const META_APP_ID_FALLBACK = '1433145635598816';

/** Orígenes desde los que puede volver el OAuth. El path del admin no entra acá. */
export const META_OAUTH_ORIGINS = [
  'https://diamondfilms.com',
  'https://diamond-films.netlify.app',
  'http://localhost:3000',
] as const;

export const META_PRIVACY_URL = 'https://diamondfilms.com/AR/privacy-policy';
export const META_DELETION_URL = 'https://diamondfilms.com/AR/eliminacion-datos-meta';

export const META_SCOPES = [
  'catalog_management',
  'business_management',
  'pages_show_list',
  'pages_read_engagement',
] as const;

export function metaAppId(): string {
  return process.env.META_APP_ID?.trim() || META_APP_ID_FALLBACK;
}

export function metaAppSecret(): string {
  return process.env.META_APP_SECRET?.trim() || '';
}

export function metaLoginConfigId(): string {
  return process.env.META_LOGIN_CONFIG_ID?.trim() || '';
}

export function metaConfigured(): boolean {
  return Boolean(metaAppId() && metaAppSecret());
}

export function requestOrigin(request: Request): string {
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .trim();
  if (!host) return getSiteUrl();
  const forwarded = request.headers.get('x-forwarded-proto')?.split(',')[0].trim();
  const proto = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : forwarded || 'https';
  return `${proto}://${host}`.replace(/\/$/, '');
}

export function isAllowedMetaOrigin(origin: string): boolean {
  return (META_OAUTH_ORIGINS as readonly string[]).includes(origin.replace(/\/$/, ''));
}

/** El callback tiene que ser exactamente el mismo string en el diálogo y en el canje del code. */
export function metaRedirectUri(request?: Request): string {
  const forced = process.env.META_REDIRECT_URI?.trim();
  if (forced) return forced.replace(/\/$/, '');
  const origin = request ? requestOrigin(request) : getSiteUrl();
  const base = isAllowedMetaOrigin(origin) ? origin : getSiteUrl();
  return `${base}/api/meta/callback`;
}

export function catalogLinkOrigin(request?: Request): string {
  if (!request) return getSiteUrl();
  const origin = requestOrigin(request);
  return isAllowedMetaOrigin(origin) ? origin : getSiteUrl();
}
