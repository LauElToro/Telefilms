const DEFAULT_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://diamondfilms.com';

export const SITE_NAME = 'Diamond Films';
export const LOGO_PATH = '/diamond-films-logo.png';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_ORIGIN;
  return raw.replace(/\/$/, '');
}
