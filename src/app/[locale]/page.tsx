import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import HomeClient from '../HomeClient';
import { cmsGetPrincipalHeroSlides, cmsGetPublishedFilms } from '@/lib/cms/films';
import type { HeroSlide } from '@/lib/cms/films';
import type { Film } from '@/types';
import { cmsGetHomeFilmRows, pickPrimaryHomeCarousel } from '@/lib/cms/homeRows';
import { cmsGetPublishedEditorials } from '@/lib/cms/press';
import { displayFilmGenre } from '@/lib/filmGenresI18n';
import JsonLdHome from '@/components/JsonLdHome';
import Footer from '@/components/Footer';
import { getSiteUrl, LOGO_PATH, SITE_NAME } from '@/lib/site';
import { routing } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const mod = await import(`../../../messages/es.json`);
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
        'es-AR': `${base}/AR`,
        'es-MX': `${base}/MX`,
        'es-ES': `${base}/ES`,
        'x-default': `${base}/${routing.defaultLocale}`,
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

  const [catalogFilms, heroSlides, featured] = await Promise.all([
    cmsGetPublishedFilms(locale),
    cmsGetPrincipalHeroSlides(locale),
    cmsGetPublishedEditorials(locale, { limit: 5, featuredOnly: true }),
  ]);
  const latest = await cmsGetPublishedEditorials(locale, { limit: 6 });
  const seen = new Set(featured.map((item) => item.id));
  const editorials = [...featured, ...latest.filter((item) => !seen.has(item.id))].slice(0, 5);
  const homeRows = await cmsGetHomeFilmRows(locale, catalogFilms);
  const primaryCarouselFilms = pickPrimaryHomeCarousel(homeRows, catalogFilms);

  return (
    <>
      <JsonLdHome />
      <HomeClient
        footer={<Footer />}
        heroSlides={heroSlides}
        catalogFilms={pickHomeCatalog(catalogFilms, heroSlides, primaryCarouselFilms)}
        catalogGenres={collectGenres(catalogFilms)}
        editorials={editorials}
      />
    </>
  );
}

function collectGenres(catalog: Film[]): string[] {
  const set = new Set(catalog.flatMap((film) => film.genres));
  return [...set].sort((a, b) => displayFilmGenre(a).localeCompare(displayFilmGenre(b), 'es'));
}

function pickHomeCatalog(catalog: Film[], heroSlides: HeroSlide[], primary: Film[]): Film[] {
  const heroIds = new Set(
    heroSlides.flatMap((slide) => (slide.kind === 'film' ? [slide.film.id] : [])),
  );
  const extraPrimary = primary.filter((film) => !heroIds.has(film.id));
  const pool = extraPrimary.length > 0 ? extraPrimary : catalog.filter((film) => !heroIds.has(film.id));
  const list = pool.length > 0 ? pool : catalog;
  return list.slice(0, 5);
}
