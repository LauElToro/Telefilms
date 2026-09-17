import { getSiteUrl } from '@/lib/site';
import { routing } from '@/i18n/routing';

/** pathSuffix con barra inicial, ej. `/collections` o `/editorial/e1` */
export function hreflangAlternates(pathSuffix: string) {
  const base = getSiteUrl();
  const languages: Record<string, string> = {
    'x-default': `${base}/${routing.defaultLocale}${pathSuffix}`,
  };
  for (const locale of routing.locales) {
    languages[`es-${locale}`] = `${base}/${locale}${pathSuffix}`;
  }
  return { languages };
}
