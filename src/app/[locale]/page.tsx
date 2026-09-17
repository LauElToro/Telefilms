import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import HomeClient from '../HomeClient';
import { cmsGetPrincipalHeroSlides, cmsGetPublishedFilms } from '@/lib/cms/films';
import { cmsGetHomeFilmRows, pickPrimaryHomeCarousel } from '@/lib/cms/homeRows';
import { cmsGetPublishedEditorials } from '@/lib/cms/press';
import JsonLdHome from '@/components/JsonLdHome';
import Footer from '@/components/Footer';
import { getSiteUrl, LOGO_PATH, SITE_NAME } from '@/lib/site';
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
    applicationName: SITE_NAME,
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
      siteName: SITE_NAME,
      title: t('title'),
      description: t('description'),
      images: [{ url: LOGO_PATH, alt: t('ogImageAlt') }],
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

  const [catalogFilms, heroSlides, editorials] = await Promise.all([
    cmsGetPublishedFilms(locale),
    cmsGetPrincipalHeroSlides(locale),
    cmsGetPublishedEditorials(locale, { limit: 3 }),
  ]);
  const homeRows = await cmsGetHomeFilmRows(locale, catalogFilms);
  const primaryCarouselFilms = pickPrimaryHomeCarousel(homeRows, catalogFilms);

  return (
    <>
      <JsonLdHome />
      <HomeClient
        footer={<Footer />}
        heroSlides={heroSlides}
        primaryCarouselFilms={primaryCarouselFilms}
        editorials={editorials}
      />
    </>
  );
}
