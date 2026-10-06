import { Suspense, type ReactNode } from 'react';

import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';
import { cmsGetSiteSettings, DEFAULT_SITE_SETTINGS } from '@/lib/cms/siteSettings';
import { socialForCountry } from '@/lib/socialByCountry';

async function SiteSettingsResolved({
  children,
  country,
}: {
  children: ReactNode;
  country?: string;
}) {
  const value = await cmsGetSiteSettings(country);
  return <SiteSettingsProvider value={value}>{children}</SiteSettingsProvider>;
}

export function SiteSettingsBoundary({
  children,
  country,
}: {
  children: ReactNode;
  country?: string;
}) {
  return (
    <Suspense
      fallback={
        <SiteSettingsProvider
          value={{ ...DEFAULT_SITE_SETTINGS, social: socialForCountry(country) }}
        >
          {children}
        </SiteSettingsProvider>
      }
    >
      <SiteSettingsResolved country={country}>{children}</SiteSettingsResolved>
    </Suspense>
  );
}
