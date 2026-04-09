'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import { EDITORIALS } from '@/data/mockData';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  footer: ReactNode;
};

export default function EditorialIndexClient({ footer }: Props) {
  const t = useTranslations('pages.editorial');
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const h1 = isV3
    ? 'text-4xl md:text-5xl font-serif font-bold tracking-tight text-stone-900'
    : isV2
      ? 'text-4xl font-bold tracking-tight text-white drop-shadow-sm md:text-5xl'
      : 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = isV3
    ? 'mt-4 max-w-2xl text-base md:text-lg text-stone-600 leading-relaxed'
    : isV2
      ? 'mt-4 max-w-2xl border-l-2 border-cyan-200/40 pl-4 text-base leading-relaxed text-white/88 md:text-lg'
      : 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-8 md:pt-32 md:pb-10`}>
          <h1 className={h1}>{t('title')}</h1>
          <p className={lead}>{t('lead')}</p>
        </header>
        <section
          className={`${PAGE_SHELL} space-y-8 md:space-y-10 pb-16 md:pb-24`}
        >
          {EDITORIALS.map((editorial, index) => (
            <EditorialPreviewCard
              key={editorial.id}
              editorial={editorial}
              index={index}
            />
          ))}
        </section>
      </main>
    </InnerLayout>
  );
}
