import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import InnerLayout from '@/components/InnerLayout';
import Footer from '@/components/Footer';
import LegalDocument from '@/components/LegalDocument';
import PublicPageHeader from '@/components/PublicPageHeader';
import { PAGE_SHELL } from '@/constants/layout';
import { regionForCountry } from '@/lib/countries';
import { readLegalHtml } from '@/lib/legalFiles';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.cookies' });
  return {
    title: t('pageTitle'),
    robots: { index: false, follow: false },
  };
}

type Props = { params: Promise<{ locale: string }> };

export default async function CookiePolicyPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.cookies' });

  return (
    <InnerLayout footer={<Footer />}>
      <main>
        <PublicPageHeader title={t('pageTitle')} />
        <div className={`${PAGE_SHELL} pb-16 md:pb-24`}>
          <div className="legal-page-paper mx-auto max-w-5xl overflow-x-auto pt-10">
            <LegalDocument text={readLegalHtml(regionForCountry(locale) === 'EU' ? 'cookies' : 'cookies-latam')} />
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
