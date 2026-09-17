'use client';

import type { ReactNode } from 'react';
import { Mail, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import PublicPageHeader from '@/components/PublicPageHeader';
import ContactForm from '@/components/ContactForm';
import SocialLinks from '@/components/SocialLinks';
import { EYEBROW } from '@/components/publicUi';
import { PAGE_SHELL } from '@/constants/layout';

type Props = {
  footer: ReactNode;
  aboutBody: string;
  contactEmail: string;
  contactPhone: string;
  social: Record<string, string>;
};

export default function AboutPageClient({
  footer,
  aboutBody,
  contactEmail,
  contactPhone,
  social,
}: Props) {
  const t = useTranslations('pages.about');
  const tContact = useTranslations('pages.contact');
  const paragraphs = aboutBody.split('\n\n').map((p) => p.trim()).filter(Boolean);

  return (
    <InnerLayout footer={footer}>
      <main>
        <PublicPageHeader title={t('title')} lead={t('lead')} />
        <div className={`${PAGE_SHELL} pb-20 md:pb-28`}>
          <div className="grid gap-12 border-t border-white/10 pt-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-16 md:pt-14">
            <div className="space-y-6">
              {paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 48)}
                  className="max-w-2xl text-base leading-[1.8] text-white/68 md:text-lg md:leading-[1.8]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <aside className="space-y-8">
              <div>
                <p className={EYEBROW}>{t('contactEyebrow')}</p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-4 flex items-center gap-3 text-lg font-semibold tracking-tight text-white transition-colors duration-300 hover:text-white/70"
                >
                  <Mail size={18} strokeWidth={1.75} className="shrink-0 text-white/45" />
                  {contactEmail}
                </a>
                {contactPhone ? (
                  <a
                    href={`tel:${contactPhone.replace(/\s/g, '')}`}
                    className="mt-3 flex items-center gap-3 text-base text-white/70 transition-colors duration-300 hover:text-white"
                  >
                    <Phone size={18} strokeWidth={1.75} className="shrink-0 text-white/45" />
                    {contactPhone}
                  </a>
                ) : null}
              </div>
              {Object.values(social ?? {}).some(Boolean) ? (
                <div>
                  <p className={`${EYEBROW} mb-4`}>{t('socialEyebrow')}</p>
                  <SocialLinks social={social} />
                </div>
              ) : null}
            </aside>
          </div>

          <div className="mt-16 grid gap-10 border-t border-white/10 pt-12 md:grid-cols-2 md:gap-16">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                {t('formTitle')}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/50">
                {tContact('lead')}
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
