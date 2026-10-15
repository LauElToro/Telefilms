import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import FilmDetailClient from '@/components/FilmDetailClient';
import Footer from '@/components/Footer';
import { cmsGetAllFilmIds, cmsGetFilmById } from '@/lib/cms/films';
import { getSiteUrl, LOGO_PATH, SITE_NAME } from '@/lib/site';
import { hreflangAlternates } from '@/lib/localeAlternates';
import { routing } from '@/i18n/routing';

export const dynamicParams = true;

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateStaticParams() {
  const ids = await cmsGetAllFilmIds();
  const out: { locale: string; id: string }[] = [];
  for (const locale of routing.locales) {
    for (const id of ids) {
      out.push({ locale, id });
    }
  }
  return out;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const film = await cmsGetFilmById(id, locale);
  if (!film) {
    const t = await getTranslations({ locale, namespace: 'pages.article' });
    return { title: t('notFoundMetaTitle') };
  }

  const tFilm = await getTranslations({ locale, namespace: 'pages.film' });
  const mod = await import(`../../../../../messages/es.json`);
  const base = getSiteUrl();
  const path = `/film/${id}`;
  const pageUrl = `${base}/${locale}${path}`;
  const title = `${film.title} | ${SITE_NAME}`;

  return {
    metadataBase: new URL(base),
    title,
    description: tFilm('metaDescription'),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: hreflangAlternates(path).languages,
    },
    openGraph: {
      type: 'website',
      locale: mod.default.meta.ogLocale,
      url: pageUrl,
      siteName: SITE_NAME,
      title,
      description: tFilm('metaDescription'),
      images: [{ url: film.thumbnail || LOGO_PATH, alt: film.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: tFilm('metaDescription'),
    },
  };
}

export default async function FilmPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const film = await cmsGetFilmById(id, locale);
  if (!film) {
    notFound();
  }

  return <FilmDetailClient film={film} footer={<Footer />} />;
}
