import { unstable_cache } from 'next/cache';

import { getPrisma } from '@/lib/prisma';
import {
  regionForCountry,
  SETTINGS_REGIONAL_EU,
  SETTINGS_REGIONAL_LATAM,
} from '@/lib/countries';
import { socialForCountry } from '@/lib/socialByCountry';

export const CMS_SITE_SETTINGS_CACHE_TAG = 'cms-site-settings';

export type PublicSiteSettings = {
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  aboutBody: string;
  termsOfUseText: string;
  termsOfUseTextEn: string;
  privacyPolicyText: string;
  privacyPolicyTextEn: string;
  social: Record<string, string>;
};

function filledSocial(social: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(social).filter(([, value]) => value.trim()));
}

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contactEmail: 'info@diamondfilms.com',
  contactPhone: '',
  contactAddress: '',
  aboutBody: '',
  termsOfUseText: '',
  termsOfUseTextEn: '',
  privacyPolicyText: '',
  privacyPolicyTextEn: '',
  social: {},
};

function rebrandLegacyCopy(text: string): string {
  return (text ?? '')
    .replaceAll('Telefilms Group', 'Diamond Films')
    .replaceAll('TELEFILMS', 'DIAMOND FILMS')
    .replaceAll('Telefilms', 'Diamond Films')
    .replaceAll('telefilmsgroup.com', 'diamondfilms.com');
}

function publicContactEmail(email: string | null | undefined): string {
  const value = email?.trim() ?? '';
  if (/telefilms/i.test(value)) return '';
  if (value.toLowerCase() === 'andrea@diamondfilms.com.ar') return DEFAULT_SITE_SETTINGS.contactEmail;
  return value;
}

function parseSocial(raw: string | null | undefined): Record<string, string> {
  try {
    const v = JSON.parse(raw || '{}');
    if (!v || typeof v !== 'object') return {};
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>).map(([k, val]) => [k, String(val ?? '')]),
    );
  } catch {
    return {};
  }
}

function mapRow(row: {
  contactEmail: string;
  contactPhone?: string | null;
  contactAddress: string;
  aboutBody?: string | null;
  termsOfUseText: string;
  termsOfUseTextEn: string;
  privacyPolicyText: string;
  privacyPolicyTextEn: string;
  socialJson: string;
}): PublicSiteSettings {
  return {
    contactEmail: publicContactEmail(row.contactEmail),
    contactPhone: row.contactPhone?.trim() ?? '',
    contactAddress: rebrandLegacyCopy(row.contactAddress?.trim() ?? ''),
    aboutBody: rebrandLegacyCopy(row.aboutBody?.trim() ?? ''),
    termsOfUseText: rebrandLegacyCopy(row.termsOfUseText?.trim() ?? ''),
    termsOfUseTextEn: rebrandLegacyCopy(row.termsOfUseTextEn?.trim() ?? ''),
    privacyPolicyText: rebrandLegacyCopy(row.privacyPolicyText?.trim() ?? ''),
    privacyPolicyTextEn: rebrandLegacyCopy(row.privacyPolicyTextEn?.trim() ?? ''),
    social: filledSocial(parseSocial(row.socialJson)),
  };
}

function mergeSettings(base: PublicSiteSettings, over: PublicSiteSettings | null): PublicSiteSettings {
  if (!over) return base;
  return {
    contactEmail: over.contactEmail || base.contactEmail,
    contactPhone: over.contactPhone || base.contactPhone,
    contactAddress: over.contactAddress || base.contactAddress,
    aboutBody: over.aboutBody || base.aboutBody,
    termsOfUseText: over.termsOfUseText || base.termsOfUseText,
    termsOfUseTextEn: over.termsOfUseTextEn || base.termsOfUseTextEn,
    privacyPolicyText: over.privacyPolicyText || base.privacyPolicyText,
    privacyPolicyTextEn: over.privacyPolicyTextEn || base.privacyPolicyTextEn,
    social: { ...base.social, ...Object.fromEntries(Object.entries(over.social).filter(([, v]) => v)) },
  };
}

async function cmsGetSiteSettingsFromDb(country?: string): Promise<PublicSiteSettings> {
  const prisma = getPrisma();
  if (!prisma) return { ...DEFAULT_SITE_SETTINGS, social: socialForCountry(country) };
  try {
  const regionalKey = country && regionForCountry(country) === 'EU' ? SETTINGS_REGIONAL_EU : SETTINGS_REGIONAL_LATAM;
  const [regional, local, legacy] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { country: regionalKey } }),
    country ? prisma.siteSettings.findUnique({ where: { country } }) : null,
    prisma.siteSettings.findFirst({ where: { OR: [{ country: '_LATAM' }, { id: 1 }] }, orderBy: { id: 'asc' } }),
  ]);
  const base = mapRow(regional ?? legacy ?? {
    contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
    contactPhone: '',
    contactAddress: '',
    aboutBody: '',
    termsOfUseText: '',
    termsOfUseTextEn: '',
    privacyPolicyText: '',
    privacyPolicyTextEn: '',
    socialJson: '{}',
  });
  const localRow = local ? mapRow(local) : null;
  const merged = mergeSettings(base, localRow);
  return {
    ...merged,
    contactEmail: merged.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
    // Regional < cuentas oficiales del país < lo cargado en el panel para ese país.
    social: { ...base.social, ...socialForCountry(country), ...(localRow?.social ?? {}) },
  };
  } catch {
    try {
      const legacy = await prisma.siteSettings.findFirst({ orderBy: { id: 'asc' } });
      return legacy
        ? { ...mapRow(legacy), social: socialForCountry(country) }
        : { ...DEFAULT_SITE_SETTINGS, social: socialForCountry(country) };
    } catch {
      return { ...DEFAULT_SITE_SETTINGS, social: socialForCountry(country) };
    }
  }
}

export async function cmsGetSiteSettings(country?: string): Promise<PublicSiteSettings> {
  return loadSiteSettings(country);
}

async function loadSiteSettings(country?: string): Promise<PublicSiteSettings> {
  if (!getPrisma()) return cmsGetSiteSettingsFromDb(country);
  const key = country || '_default';
  const cached = unstable_cache(
    () => cmsGetSiteSettingsFromDb(country),
    ['cms-site-settings-public-v8', key],
    { revalidate: 300, tags: [CMS_SITE_SETTINGS_CACHE_TAG] },
  );
  return cached();
}
