import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import HomeClient from '../HomeClient';
import { cmsGetPrincipalBannerFilms, cmsGetPublishedFilms } from '@/lib/cms/films';
import { cmsGetHomeFilmRows } from '@/lib/cms/homeRows';
import { cmsGetPublishedEditorials } from '@/lib/cms/press';
import JsonLdHome from '@/components/JsonLdHome';
import HomeSeoSections from '@/components/HomeSeoSections';
import Footer from '@/components/Footer';
import { COLLECTIONS } from '@/data/mockData';
import { getSiteUrl } from '@/lib/site';
import { routing } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const mod = await import(`../../../messages/${locale}.json`);
  const base = getSiteUrl();
  const pageUrl = `${base}/${locale}`;

  return {
    metadataBase: new URL(base),
    title: t('title'),
    description: t('description'),
    applicationName: 'Telefilms',
    alternates: {
      canonical: `/${locale}`,
      languages: {
        es: `${base}/es`,
        en: `${base}/en`,
        'x-default': `${base}/es`,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
    openGraph: {
      type: 'website',
      locale: mod.default.meta.ogLocale,
      url: pageUrl,
      siteName: 'Telefilms',
      title: t('title'),
      description: t('description'),
      images: [{ url: '/telefilms-logo.webp', alt: t('ogImageAlt') }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
    },
    keywords: mod.default.meta.keywords,
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [catalogFilms, bannerFilms, editorials] = await Promise.all([
    cmsGetPublishedFilms(locale),
    cmsGetPrincipalBannerFilms(locale),
    cmsGetPublishedEditorials(locale),
  ]);
  const homeRows = await cmsGetHomeFilmRows(locale, catalogFilms);

  return (
    <>
      <JsonLdHome />
      <HomeClient
        footer={<Footer />}
        seoEnd={<HomeSeoSections />}
        bannerFilms={bannerFilms}
        homeRows={homeRows}
        editorials={editorials}
        collections={COLLECTIONS}
      />
    </>
  );
}
