import { countryChoicesForUser, type AdminSessionUser } from '@/lib/adminAuth';
import { countryLabel, isCountryCode, type CountryCode } from '@/lib/countries';
import { isAdminPathSecretValid } from '@/lib/adminEnv';

export function metaCountriesFor(user: AdminSessionUser): CountryCode[] {
  return countryChoicesForUser(user);
}

export function canManageMetaCountry(user: AdminSessionUser, country: string): country is CountryCode {
  return isCountryCode(country) && metaCountriesFor(user).includes(country);
}

export function metaCountryOptions(user: AdminSessionUser): { code: CountryCode; label: string }[] {
  return metaCountriesFor(user).map((code) => ({ code, label: countryLabel(code) }));
}

export function safeAdminPath(secret: string): string | null {
  if (!isAdminPathSecretValid(secret)) return null;
  return `/admin/${secret}`;
}
