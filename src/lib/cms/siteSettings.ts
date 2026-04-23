import { getPrisma } from '@/lib/prisma';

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

export async function cmsGetSiteSettings(): Promise<PublicSiteSettings> {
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
