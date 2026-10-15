import type { AdminSessionUser } from '@/lib/adminAuth';
import { COUNTRY_LABELS, type CountryCode } from '@/lib/countries';
import type { FilmEditorViewer } from '@/components/admin/FilmEditorClient';

export function filmEditorViewer(user: AdminSessionUser | null): FilmEditorViewer {
  if (!user || user.scope !== 'COUNTRY' || !user.country) {
    return { country: null, countryLabel: null, fields: [] };
  }
  return {
    country: user.country,
    countryLabel: COUNTRY_LABELS[user.country as CountryCode] ?? user.country,
    fields: user.fieldPermissions,
  };
}
