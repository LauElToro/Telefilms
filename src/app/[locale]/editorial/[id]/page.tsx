import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import EditorialArticleClient from '@/components/EditorialArticleClient';
import Footer from '@/components/Footer';
import { cmsGetAllEditorialIds, cmsGetEditorialById, cmsGetPublishedEditorials } from '@/lib/cms/press';
import { getSiteUrl, LOGO_PATH, SITE_NAME } from '@/lib/site';
import { hreflangAlternates } from '@/lib/localeAlternates';
import { routing } from '@/i18n/routing';
import { isExternalEditorialLink } from '@/lib/editorialNav';

export const dynamicParams = true;

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateStaticParams() {
  const ids = await cmsGetAllEditorialIds();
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
  const editorial = await cmsGetEditorialById(id, locale);
  if (!editorial) {
    const t = await getTranslations({ locale, namespace: 'pages.article' });
    return { title: t('notFoundMetaTitle') };
  }

  const mod = await import(`../../../../../messages/es.json`);
  const base = getSiteUrl();
  const path = `/editorial/${id}`;
  const pageUrl = `${base}/${locale}${path}`;
  const title = `${editorial.title} | ${SITE_NAME}`;

  return {
    metadataBase: new URL(base),
    title,
    description: editorial.subtitle,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: hreflangAlternates(path).languages,
    },
    openGraph: {
      type: 'article',
      locale: mod.default.meta.ogLocale,
      url: pageUrl,
      siteName: SITE_NAME,
      title,
      description: editorial.subtitle,
      images: [{ url: editorial.image || LOGO_PATH, alt: editorial.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: editorial.subtitle,
    },
  };
}

export default async function EditorialArticlePage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const editorial = await cmsGetEditorialById(id, locale);
  if (!editorial) {
    notFound();
  }

  if (isExternalEditorialLink(editorial)) {
    redirect(editorial.externalUrl!.trim());
  }

  const list = await cmsGetPublishedEditorials(locale, { limit: 8 });
  const related = list.filter((item) => item.id !== editorial.id).slice(0, 3);

  return (
    <EditorialArticleClient editorial={editorial} related={related} footer={<Footer />} />
  );
}
