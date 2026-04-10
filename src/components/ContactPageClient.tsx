'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

const CONTACT_EMAIL = 'contacto@telefilms.com';

type Props = {
  footer: ReactNode;
};

export default function ContactPageClient({ footer }: Props) {
  const t = useTranslations('pages.contact');
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const h1 = isV3
    ? 'text-4xl md:text-5xl font-bold tracking-tight text-stone-900'
    : isV2
      ? 'text-4xl font-bold tracking-tight text-white drop-shadow-sm md:text-5xl'
      : 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = isV3
    ? 'mt-4 max-w-2xl text-base md:text-lg text-stone-600 leading-relaxed'
    : isV2
      ? 'mt-4 max-w-2xl border-l-2 border-cyan-200/40 pl-4 text-base leading-relaxed text-white/88 md:text-lg'
      : 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

  const card = isV3
    ? 'mt-10 max-w-lg rounded-sm border border-stone-200 bg-white p-6 shadow-sm md:p-8'
    : isV2
      ? 'mt-10 max-w-lg rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md md:p-8'
      : 'mt-10 max-w-lg rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm md:p-8';

  const label = isV3
    ? 'text-xs font-semibold uppercase tracking-wider text-blue-900'
    : 'text-xs font-semibold uppercase tracking-wider text-brand-blue';

  const mailClass = isV3
    ? 'mt-2 text-lg font-semibold text-stone-900 hover:text-brand-blue transition-colors'
    : 'mt-2 text-lg font-semibold text-white hover:text-brand-blue transition-colors';

  const btnClass = isV3
    ? 'mt-6 inline-flex items-center justify-center rounded-sm bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-700'
    : isV2
      ? 'mt-6 inline-flex items-center justify-center rounded-xl bg-[#040b14] px-6 py-3 text-sm font-semibold text-cyan-50 shadow-lg ring-1 ring-white/10 transition-colors hover:bg-[#0a1f35]'
      : 'mt-6 inline-flex items-center justify-center rounded-full bg-brand-blue px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-black';

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-8 md:pt-32 md:pb-12`}>
          <h1 className={h1}>{t('title')}</h1>
          <p className={lead}>{t('lead')}</p>
          <div className={card}>
            <p className={label}>{t('emailIntro')}</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className={mailClass}>
              {CONTACT_EMAIL}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className={btnClass}>
              {t('ctaMail')}
            </a>
          </div>
        </header>
      </main>
    </InnerLayout>
  );
}
