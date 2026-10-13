'use client';

import type { ReactNode } from 'react';
import { Mail, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import PublicPageHeader from '@/components/PublicPageHeader';
import ContactForm from '@/components/ContactForm';
import { PAGE_SHELL } from '@/constants/layout';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

type Props = {
  footer: ReactNode;
};

export default function ContactPageClient({ footer }: Props) {
  const t = useTranslations('pages.contact');
  const { contactEmail, contactPhone } = useSiteSettings();

  return (
    <InnerLayout footer={footer}>
      <main>
        <PublicPageHeader title={t('title')} lead={t('lead')} />
        <div data-surface="contact" className="border-t border-white/10">
          <div className={`${PAGE_SHELL} grid gap-12 pb-20 pt-10 md:grid-cols-2 md:gap-16 md:pb-28 md:pt-14`}>
            <div>
              <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40">
                {t('emailLabel')}
              </p>
              <a
                href={`mailto:${contactEmail}`}
                className="mt-3 flex items-center gap-3 font-ui text-xl font-semibold tracking-tight text-white transition-colors duration-300 hover:text-white/70 md:text-2xl"
              >
                <Mail size={18} strokeWidth={1.75} className="shrink-0 text-white/40" />
                {contactEmail}
              </a>
              {contactPhone ? (
                <a
                  href={`tel:${contactPhone.replace(/\s/g, '')}`}
                  className="mt-4 flex items-center gap-3 text-base text-white/55 transition-colors hover:text-white"
                >
                  <Phone size={18} strokeWidth={1.75} className="shrink-0 text-white/40" />
                  {contactPhone}
                </a>
              ) : null}
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/45">{t('emailHint')}</p>
            </div>
            <ContactForm />
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
