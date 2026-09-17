import { defineRouting } from 'next-intl/routing';
import { COUNTRIES, DEFAULT_COUNTRY } from '@/lib/countries';

export const routing = defineRouting({
  locales: [...COUNTRIES],
  defaultLocale: DEFAULT_COUNTRY,
  localePrefix: 'always',
});

export type Locale = (typeof routing.locales)[number];
