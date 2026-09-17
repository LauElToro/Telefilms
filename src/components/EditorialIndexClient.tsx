'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import SectionReveal from '@/components/SectionReveal';
import { PAGE_SHELL } from '@/constants/layout';
import type { Editorial } from '@/types';

type Props = {
  footer: ReactNode;
  editorials: Editorial[];
};

export default function EditorialIndexClient({ footer, editorials }: Props) {
  const t = useTranslations('pages.editorial');

  const h1 =
    'text-3xl font-bold uppercase tracking-[0.08em] text-white md:text-4xl md:tracking-[0.06em]';

  return (
    <InnerLayout footer={footer}>
      <main className="min-h-[50vh]">
        <header
          className={`${PAGE_SHELL} pb-8 pt-[10.5rem] max-[420px]:pt-[11rem] md:pb-10 md:pt-32`}
        >
          <h1 className={h1}>{t('title')}</h1>
        </header>
        <section className={`${PAGE_SHELL} pb-14 md:pb-20`}>
          {editorials.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center text-base text-white/65">
              {t('empty')}
            </p>
          ) : (
            <SectionReveal className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-5 md:gap-6 lg:grid-cols-3">
              {editorials.map((editorial, index) => (
                <EditorialPreviewCard
                  key={editorial.id}
                  editorial={editorial}
                  index={index}
                />
              ))}
            </SectionReveal>
          )}
        </section>
      </main>
    </InnerLayout>
  );
}
