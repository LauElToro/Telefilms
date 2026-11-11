import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import EditorialIndexClient from '@/components/EditorialIndexClient';
import Footer from '@/components/Footer';
import { cmsCountPublishedEditorials, cmsGetPublishedEditorials } from '@/lib/cms/press';
import { getSiteUrl, SITE_NAME } from '@/lib/site';
import { hreflangAlternates } from '@/lib/localeAlternates';

const BANNER_COUNT = 3;
const PAGE_SIZE = 16;

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
};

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

export default async function EditorialPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { page: pageParam } = await searchParams;
  setRequestLocale(locale);

  const totalAll = await cmsCountPublishedEditorials(locale);
  const total = Math.max(0, totalAll - BANNER_COUNT);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const parsed = Number.parseInt(pageParam ?? '', 10);
  const requested = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  const page = Math.min(requested, pages);
  if (pageParam && (requested !== page || page === 1)) {
    redirect(page <= 1 ? `/${locale}/editorial` : `/${locale}/editorial?page=${page}`);
  }

  const banner =
    totalAll > 0 ? await cmsGetPublishedEditorials(locale, { limit: BANNER_COUNT }) : [];
  const rest =
    total > 0
      ? await cmsGetPublishedEditorials(locale, {
          skip: BANNER_COUNT + (page - 1) * PAGE_SIZE,
          limit: PAGE_SIZE,
        })
      : [];

  return (
    <EditorialIndexClient
      footer={<Footer />}
      banner={banner}
      rest={rest}
      page={page}
      pages={pages}
      total={total}
      pageSize={PAGE_SIZE}
    />
  );
}
