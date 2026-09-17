import { DEFAULT_COUNTRY, isCountryCode, type CountryCode } from '@/lib/countries';

const COUNTRY_COOKIE = 'df_country';

export function countryFromIpHeader(header: string | null | undefined): CountryCode {
  const raw = (header ?? '').trim().toUpperCase();
  if (isCountryCode(raw)) return raw;
  return DEFAULT_COUNTRY;
}

export function readCountryCookie(cookieHeader: string | null | undefined): CountryCode | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, v] = part.trim().split('=');
    if (k === COUNTRY_COOKIE && isCountryCode(v)) return v;
  }
  return null;
}

export function countryCookieHeader(country: CountryCode): string {
  return `${COUNTRY_COOKIE}=${country}; Path=/; Max-Age=86400; SameSite=Lax`;
}

export { COUNTRY_COOKIE };
