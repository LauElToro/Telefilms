'use client';

import type { ReactNode } from 'react';
import { useMemo } from 'react';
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
  const visible = useMemo(() => editorials, [editorials]);

  const h1 = 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead =
    'mt-4 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg';

  return (
    <InnerLayout footer={footer}>
      <main className="min-h-[50vh]">
        <header
          className={`${PAGE_SHELL} pb-8 pt-[10.5rem] max-[420px]:pt-[11rem] md:pb-10 md:pt-32`}
        >
          <h1 className={h1}>{t('title')}</h1>
          <p className={lead}>{t('lead')}</p>
        </header>
        <section
          className={`${PAGE_SHELL} space-y-8 pb-16 md:space-y-10 md:pb-24`}
        >
          {editorials.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center text-base text-white/65">
              {t('empty')}
            </p>
          ) : (
            visible.map((editorial, index) => (
              <EditorialPreviewCard
                key={editorial.id}
                editorial={editorial}
                index={index}
              />
            ))
          )}
        </section>
      </main>
    </InnerLayout>
  );
}
