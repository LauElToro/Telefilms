import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import BrowsePageClient from '@/components/BrowsePageClient';
import Footer from '@/components/Footer';
import { cmsGetPublishedFilms } from '@/lib/cms/films';
import { getSiteUrl, SITE_NAME } from '@/lib/site';
import { hreflangAlternates } from '@/lib/localeAlternates';
import type { CatalogFilm } from '@/types';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.browse' });
  const mod = await import(`../../../../messages/es.json`);
  const base = getSiteUrl();
  const path = '/browse';
  const pageUrl = `${base}/${locale}${path}`;

  return {
    metadataBase: new URL(base),
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: hreflangAlternates(path).languages,
    },
    openGraph: {
      type: 'website',
      locale: mod.default.meta.ogLocale,
      url: pageUrl,
      siteName: SITE_NAME,
      title: t('metaTitle'),
      description: t('metaDescription'),
    },
    twitter: {
      card: 'summary_large_image',
      title: t('metaTitle'),
      description: t('metaDescription'),
    },
  };
}

export default async function BrowsePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const films: CatalogFilm[] = (await cmsGetPublishedFilms(locale)).map(
    ({ id, title, subtitle, year, director, thumbnail, duration, genres, cast }) => ({
      id,
      title,
      subtitle,
      year,
      director,
      thumbnail,
      duration,
      genres,
      cast,
    }),
  );

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-brand-ink pt-28 text-white">
          <div className="mx-auto max-w-6xl animate-pulse px-6">
            <div className="h-10 w-48 rounded-lg bg-white/10" />
            <div className="mt-6 h-4 max-w-xl rounded bg-white/10" />
          </div>
        </div>
      }
    >
      <BrowsePageClient footer={<Footer />} films={films} />
    </Suspense>
  );
}
