import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import InnerLayout from '@/components/InnerLayout';
import Footer from '@/components/Footer';
import LegalDocument from '@/components/LegalDocument';
import { PAGE_SHELL } from '@/constants/layout';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ locale: string }> };

export default async function PrivacyPolicyPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations('pages.privacy');
  const site = await cmsGetSiteSettings();
  const bodyRaw =
    locale === 'en'
      ? site.privacyPolicyTextEn?.trim() || site.privacyPolicyText?.trim()
      : site.privacyPolicyText?.trim();
  const body = bodyRaw || t('empty');

  return (
    <InnerLayout footer={<Footer />}>
      <main className={`${PAGE_SHELL} py-16 md:py-20`}>
        <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
          {t('title')}
        </h1>
        <LegalDocument text={body} />
      </main>
    </InnerLayout>
  );
}

