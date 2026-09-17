import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import InnerLayout from '@/components/InnerLayout';
import Footer from '@/components/Footer';
import LegalDocument from '@/components/LegalDocument';
import { PAGE_SHELL } from '@/constants/layout';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.privacy' });
  return {
    title: t('title'),
    robots: { index: false, follow: false },
  };
}

type Props = { params: Promise<{ locale: string }> };

export default async function PrivacyPolicyPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations('pages.privacy');
  const site = await cmsGetSiteSettings(locale);
  const bodyRaw =
    locale === 'en'
      ? site.privacyPolicyTextEn?.trim() || site.privacyPolicyText?.trim()
      : site.privacyPolicyText?.trim();
  const body = bodyRaw || t('empty');

  return (
    <InnerLayout footer={<Footer />}>
      <main
        className={`${PAGE_SHELL} pb-16 pt-[10.25rem] max-[420px]:pt-[11rem] md:pb-24 md:pt-32`}
      >
        <div className="legal-page-paper mx-auto max-w-3xl">
          <h1 className="legal-doc-page-title">{t('title')}</h1>
          <LegalDocument text={body} />
        </div>
      </main>
    </InnerLayout>
  );
}

