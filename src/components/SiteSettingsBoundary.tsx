import type { ReactNode } from 'react';

import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';

/** No envolver en `<Suspense>` con `children` en el fallback: duplica el render de toda la página en el HTML. */
export async function SiteSettingsBoundary({
  children,
  country,
}: {
  children: ReactNode;
  country?: string;
}) {
  const value = await cmsGetSiteSettings(country);
  return <SiteSettingsProvider value={value}>{children}</SiteSettingsProvider>;
}
