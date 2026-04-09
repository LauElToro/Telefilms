const DEFAULT_ORIGIN = 'https://telefilms.netlify.app';

export const SITE_NAME = 'Telefilms';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_ORIGIN;
  return raw.replace(/\/$/, '');
}
