import { Suspense, type ReactNode } from 'react';

import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';
import { cmsGetSiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/cms/siteSettings';

async function SiteSettingsResolved({ children }: { children: ReactNode }) {
  const value = await cmsGetSiteSettings();
  return <SiteSettingsProvider value={value}>{children}</SiteSettingsProvider>;
}

export function SiteSettingsBoundary({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <SiteSettingsProvider value={DEFAULT_SITE_SETTINGS}>
          {children}
        </SiteSettingsProvider>
      }
    >
      <SiteSettingsResolved>{children}</SiteSettingsResolved>
    </Suspense>
  );
}
