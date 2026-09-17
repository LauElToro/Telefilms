import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Footer from '@/components/Footer';
import AboutPageClient from '@/components/AboutPageClient';
import { SITE_NAME } from '@/lib/site';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.about' });
  return {
    title: `${t('title')} | ${SITE_NAME}`,
    description: t('lead'),
    alternates: { canonical: `/${locale}/about` },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [settings, tHome] = await Promise.all([
    cmsGetSiteSettings(locale),
    getTranslations({ locale, namespace: 'pages.home' }),
  ]);

  return (
    <AboutPageClient
      footer={<Footer />}
      aboutBody={settings.aboutBody || tHome('aboutBody')}
      contactEmail={settings.contactEmail}
      contactPhone={settings.contactPhone}
      social={settings.social}
    />
  );
}
