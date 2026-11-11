import { contentRegionForUser, countryChoicesForUser, type AdminSessionUser } from '@/lib/adminAuth';
import { COUNTRY_LABELS, countryLabel, type CountryCode } from '@/lib/countries';
import type { FilmEditorViewer } from '@/components/admin/FilmEditorClient';

export function countryOptionsForUser(user: AdminSessionUser | null): { code: string; label: string }[] {
  if (!user) return [];
  return countryChoicesForUser(user).map((code) => ({ code, label: COUNTRY_LABELS[code] }));
}

export function ownCountryOption(user: AdminSessionUser | null): { code: string; label: string } | null {
  if (!user || user.scope !== 'COUNTRY' || !user.country) return null;
  return { code: user.country, label: countryLabel(user.country) };
}

export function filmEditorViewer(user: AdminSessionUser | null): FilmEditorViewer {
  const countryChoices = countryOptionsForUser(user);
  const region = user ? contentRegionForUser(user) : null;
  if (!user || user.scope !== 'COUNTRY' || !user.country) {
    return { country: null, countryLabel: null, fields: [], countryChoices, region };
  }
  return {
    country: user.country,
    countryLabel: COUNTRY_LABELS[user.country as CountryCode] ?? countryLabel(user.country),
    fields: user.fieldPermissions,
    countryChoices,
    region,
  };
}
