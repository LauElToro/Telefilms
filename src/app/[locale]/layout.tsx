import { Suspense } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import { LocaleTransitionProvider } from '@/components/LocaleTransitionProvider';
import PublicAnalytics from '@/components/PublicAnalytics';
import CookieConsent from '@/components/CookieConsent';
import NewsletterPopup from '@/components/NewsletterPopup';
import ThemeSwitch from '@/components/ThemeSwitch';
import { SiteSettingsBoundary } from '@/components/SiteSettingsBoundary';
import { MotionLazyProvider } from '@/components/MotionLazyProvider';

/** Catálogo y CMS viven en SQLite; el seed corre al arrancar Docker, no en `next build`. Sin esto, el HTML queda vacío (SSG con BD de build). */
export const dynamic = 'force-dynamic';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <SiteSettingsBoundary country={locale}>
        <MotionLazyProvider>
          <LocaleHtmlLang locale={locale} />
          <LocaleTransitionProvider>
            <Suspense fallback={null}>
              <PublicAnalytics />
            </Suspense>
            <NewsletterPopup />
            <CookieConsent />
            <ThemeSwitch />
            {children}
          </LocaleTransitionProvider>
        </MotionLazyProvider>
      </SiteSettingsBoundary>
    </NextIntlClientProvider>
  );
}
