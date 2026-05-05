import { unstable_cache } from 'next/cache';

import { getPrisma } from '@/lib/prisma';

export const CMS_SITE_SETTINGS_CACHE_TAG = 'cms-site-settings';

export type PublicSiteSettings = {
  contactEmail: string;
  contactAddress: string;
  termsOfUseText: string;
  termsOfUseTextEn: string;
  privacyPolicyText: string;
  privacyPolicyTextEn: string;
};

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contactEmail: 'info@telefilmsgroup.com',
  contactAddress: '',
  termsOfUseText: '',
  termsOfUseTextEn: '',
  privacyPolicyText: '',
  privacyPolicyTextEn: '',
};

async function cmsGetSiteSettingsFromDb(): Promise<PublicSiteSettings> {
  const prisma = getPrisma();
  if (!prisma) return DEFAULT_SITE_SETTINGS;
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (!row) return DEFAULT_SITE_SETTINGS;
  return {
    contactEmail: row.contactEmail?.trim() || DEFAULT_SITE_SETTINGS.contactEmail,
    contactAddress: row.contactAddress?.trim() ?? '',
    termsOfUseText: row.termsOfUseText?.trim() ?? '',
    termsOfUseTextEn: row.termsOfUseTextEn?.trim() ?? '',
    privacyPolicyText: row.privacyPolicyText?.trim() ?? '',
    privacyPolicyTextEn: row.privacyPolicyTextEn?.trim() ?? '',
  };
}

const cmsGetSiteSettingsCached = unstable_cache(
  cmsGetSiteSettingsFromDb,
  ['cms-site-settings-public-v1'],
  { revalidate: 300, tags: [CMS_SITE_SETTINGS_CACHE_TAG] },
);

export async function cmsGetSiteSettings(): Promise<PublicSiteSettings> {
  if (!getPrisma()) return cmsGetSiteSettingsFromDb();
  return cmsGetSiteSettingsCached();
}
