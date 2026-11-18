import type { CountryCode } from '@/lib/countries';

/** Cuentas oficiales por país. Fuente: hoja "Enlaces a redes". */
export const SOCIAL_BY_COUNTRY: Partial<Record<CountryCode, Record<string, string>>> = {
  AR: {
    instagram: 'https://www.instagram.com/diamondfilmsarg/',
    facebook: 'https://www.facebook.com/DiamondFilms/',
    x: 'https://x.com/DiamondFilmsArg',
    youtube: 'https://www.youtube.com/@DiamondFilmsLatam',
    tiktok: 'https://www.tiktok.com/@diamondfilmsarg',
  },
  BO: {
    instagram: 'https://www.instagram.com/diamondfilmsbo/',
    facebook: 'https://www.facebook.com/DiamondFilmsBO/',
    x: 'https://x.com/DiamondFilmsbo',
    youtube: 'https://www.youtube.com/@DiamondFilmsLatam',
    tiktok: 'https://www.tiktok.com/@diamondfilmsbo',
  },
  CL: {
    instagram: 'https://www.instagram.com/diamondfilmschile/',
    facebook: 'https://www.facebook.com/DiamondFilmsChile/',
    x: 'https://x.com/DiamondFilmsCh',
    youtube: 'https://www.youtube.com/@DiamondFilmsLatam',
    tiktok: 'https://www.tiktok.com/@diamondfilmschile',
  },
  CO: {
    instagram: 'https://www.instagram.com/diamondfilmscolombia/',
    facebook: 'https://www.facebook.com/DiamondFilmsColombia/',
    x: 'https://x.com/diamondfilmsco',
    youtube: 'https://www.youtube.com/@DiamondFilmsLatam',
    tiktok: 'https://www.tiktok.com/@diamondfilmscolombia',
  },
  ES: {
    instagram: 'https://www.instagram.com/diamondfilmses/',
    facebook: 'https://www.facebook.com/DiamondFilmsEs/',
    x: 'https://x.com/DiamondFilmsES',
    youtube: 'https://www.youtube.com/@DiamondFilmsEs',
    tiktok: 'https://www.tiktok.com/@diamondfilmses',
  },
  MX: {
    instagram: 'https://www.instagram.com/diamondfilmsmex/',
    facebook: 'https://www.facebook.com/DiamondFilmsMex/',
    x: 'https://x.com/DiamondFilmsMex',
    youtube: 'https://www.youtube.com/@DiamondFilmsLatam',
    tiktok: 'https://www.tiktok.com/@diamondfilmsmex',
  },
  PE: {
    instagram: 'https://www.instagram.com/diamondfilmspe/',
    facebook: 'https://www.facebook.com/DiamondFilmsPeru',
    x: 'https://x.com/DiamondFilmsPe',
    youtube: 'https://www.youtube.com/@DiamondFilmsLatam',
    tiktok: 'https://www.tiktok.com/@diamondfilmsperu',
  },
};

export function socialForCountry(country?: string | null): Record<string, string> {
  if (!country) return {};
  return SOCIAL_BY_COUNTRY[country as CountryCode] ?? {};
}

function filledLinks(source?: Record<string, string> | null): Record<string, string> {
  return Object.fromEntries(
    Object.entries(source ?? {})
      .map(([key, value]) => [key, String(value ?? '').trim()] as const)
      .filter(([, value]) => value),
  );
}

/** Regional < cuenta oficial del país < lo guardado para ese país. */
export function resolveSocialLinks(
  country: string | null | undefined,
  regional?: Record<string, string> | null,
  local?: Record<string, string> | null,
): Record<string, string> {
  return { ...filledLinks(regional), ...filledLinks(socialForCountry(country)), ...filledLinks(local) };
}
