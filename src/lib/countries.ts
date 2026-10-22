export const LATAM_COUNTRIES = [
  'AR',
  'MX',
  'CL',
  'PE',
  'CO',
  'BO',
  'UY',
  'PY',
  'EC',
] as const;

export const EU_COUNTRIES = ['ES'] as const;

export const COUNTRIES = [...LATAM_COUNTRIES, ...EU_COUNTRIES] as const;

export type CountryCode = (typeof COUNTRIES)[number];
export type ContentRegion = 'LATAM' | 'EU';
export type AdminScope = 'SUPERADMIN' | 'REGIONAL' | 'EU' | 'COUNTRY';

export const DEFAULT_COUNTRY: CountryCode = 'AR';

export const COUNTRY_LABELS: Record<CountryCode, string> = {
  AR: 'Argentina',
  MX: 'México',
  CL: 'Chile',
  PE: 'Perú',
  CO: 'Colombia',
  BO: 'Bolivia',
  UY: 'Uruguay',
  PY: 'Paraguay',
  EC: 'Ecuador',
  ES: 'España',
};

export const FIELD_PERMISSIONS = [
  'title',
  'subtitle',
  'image',
  'backdrop',
  'description',
  'cast',
  'director',
  'duration',
  'genres',
  'trailer',
  'gallery',
  'visibility',
] as const;

export type FieldPermission = (typeof FIELD_PERMISSIONS)[number];

export const ADMIN_MODULES = [
  'films',
  'press',
  'home',
  'site',
  'newsletter',
  'users',
] as const;

export type AdminModule = (typeof ADMIN_MODULES)[number];

export const SETTINGS_REGIONAL_LATAM = '_LATAM';
export const SETTINGS_REGIONAL_EU = '_EU';

export function isCountryCode(value: string | undefined | null): value is CountryCode {
  return !!value && (COUNTRIES as readonly string[]).includes(value);
}

export function countryLabel(code: string | null | undefined): string {
  if (!code) return '';
  return COUNTRY_LABELS[code as CountryCode] ?? code;
}

export function regionForCountry(country: string): ContentRegion {
  return country === 'ES' ? 'EU' : 'LATAM';
}

export function countriesForRegion(region: ContentRegion): readonly CountryCode[] {
  return region === 'EU' ? EU_COUNTRIES : LATAM_COUNTRIES;
}

export function regionForAdminScope(scope: AdminScope, country?: string | null): ContentRegion | null {
  if (scope === 'REGIONAL') return 'LATAM';
  if (scope === 'EU') return 'EU';
  if (scope === 'COUNTRY' && country) return regionForCountry(country);
  return null;
}
