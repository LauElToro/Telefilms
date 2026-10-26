import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import EditorialIndexClient from '@/components/EditorialIndexClient';
import Footer from '@/components/Footer';
import { cmsGetPublishedEditorials } from '@/lib/cms/press';
import { NEWS_CAROUSEL_MAX } from '@/lib/heroCarousel';
import { getSiteUrl, SITE_NAME } from '@/lib/site';
import { hreflangAlternates } from '@/lib/localeAlternates';
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.editorial' });
  const mod = await import(`../../../../messages/es.json`);
  const base = getSiteUrl();
  const path = '/editorial';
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

export default async function EditorialPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [editorials, carousel] = await Promise.all([
    cmsGetPublishedEditorials(locale),
    cmsGetPublishedEditorials(locale, { carouselOnly: true, limit: NEWS_CAROUSEL_MAX }),
  ]);

  return <EditorialIndexClient footer={<Footer />} editorials={editorials} carousel={carousel} />;
}
