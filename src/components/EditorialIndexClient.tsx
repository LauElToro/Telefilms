'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import { PAGE_SHELL } from '@/constants/layout';
import type { Editorial } from '@/types';

type Props = {
  footer: ReactNode;
  editorials: Editorial[];
};

export default function EditorialIndexClient({ footer, editorials }: Props) {
  const t = useTranslations('pages.editorial');

  const h1 = 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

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
          {editorials.map((editorial, index) => (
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
