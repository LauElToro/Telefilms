import { getPrisma } from '@/lib/prisma';

export type SiteSocial = {
  instagram: string;
  twitter: string;
  youtube: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
};

export type PublicSiteSettings = {
  contactEmail: string;
  social: SiteSocial;
};

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contactEmail: 'contacto@telefilms.com',
  social: {
    instagram: '',
    twitter: '',
    youtube: '',
    facebook: '',
    tiktok: '',
    linkedin: '',
  },
};

function parseSocialJson(raw: string | null | undefined): SiteSocial {
  const base = { ...DEFAULT_SITE_SETTINGS.social };
  if (!raw?.trim()) return base;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    for (const k of Object.keys(base) as (keyof SiteSocial)[]) {
      const v = o[k];
      if (typeof v === 'string' && v.trim()) base[k] = v.trim();
    }
  } catch {
    /* ignore */
  }
  return base;
}

export async function cmsGetSiteSettings(): Promise<PublicSiteSettings> {
  const prisma = getPrisma();
  if (!prisma) return DEFAULT_SITE_SETTINGS;
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (!row) return DEFAULT_SITE_SETTINGS;
  return {
    contactEmail: row.contactEmail?.trim() || DEFAULT_SITE_SETTINGS.contactEmail,
    social: parseSocialJson(row.socialJson),
  };
}
