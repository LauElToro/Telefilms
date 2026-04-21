'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { PublicSiteSettings } from '@/lib/cms/siteSettings';
import { DEFAULT_SITE_SETTINGS } from '@/lib/cms/siteSettings';

const SiteSettingsContext = createContext<PublicSiteSettings>(DEFAULT_SITE_SETTINGS);

export function SiteSettingsProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: PublicSiteSettings;
}) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): PublicSiteSettings {
  return useContext(SiteSettingsContext);
}
