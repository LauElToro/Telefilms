import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import CollectionsPageClient from '@/components/CollectionsPageClient';
import Footer from '@/components/Footer';
import { COLLECTIONS } from '@/data/mockData';
import { getSiteUrl, SITE_NAME } from '@/lib/site';
import { hreflangAlternates } from '@/lib/localeAlternates';
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.collections' });
  const mod = await import(`../../../../messages/${locale}.json`);
  const base = getSiteUrl();
  const path = '/collections';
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

export default async function CollectionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CollectionsPageClient footer={<Footer />} collections={COLLECTIONS} />;
}
