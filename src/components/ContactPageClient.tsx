'use client';

import type { ReactNode } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

type Props = {
  footer: ReactNode;
};

export default function ContactPageClient({ footer }: Props) {
  const t = useTranslations('pages.contact');
  const { contactEmail, contactAddress } = useSiteSettings();
  const addressText = contactAddress.trim() || t('addressBody');

  const mailHref = `mailto:${contactEmail}`;

  return (
    <InnerLayout footer={footer}>
      <main>
        <div className="relative overflow-hidden border-b border-white/10">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(0,114,206,0.22),transparent_55%)]"
            aria-hidden
          />
          <div className={`${PAGE_SHELL} relative py-20 md:py-28`}>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-blue">
              {t('eyebrow')}
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-white md:text-5xl">
              {t('title')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
              {t('lead')}
            </p>

            <div className="mt-14 grid gap-6 md:mt-16 md:grid-cols-2 md:gap-8">
              <a
                href={mailHref}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/12 bg-linear-to-br from-white/[0.09] to-white/[0.02] p-8 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.85)] ring-1 ring-white/10 transition-all hover:border-brand-blue/40 hover:ring-brand-blue/25 md:min-h-[220px]"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-brand-blue/20 text-brand-blue transition-colors group-hover:bg-brand-blue/30">
                  <Mail className="h-6 w-6" aria-hidden />
                </span>
                <div className="mt-8">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t('emailLabel')}
                  </p>
                  <p className="mt-2 break-all text-lg font-semibold text-white transition-colors group-hover:text-brand-blue md:text-xl">
                    {contactEmail}
                  </p>
                  <p className="mt-3 text-sm text-white/55">{t('emailHint')}</p>
                </div>
              </a>

              <div className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-8 ring-1 ring-white/5 md:min-h-[220px]">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-white/5 text-white/90">
                  <MapPin className="h-6 w-6" aria-hidden />
                </span>
                <div className="mt-8">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t('addressLabel')}
                  </p>
                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-white/90">
                    {addressText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
