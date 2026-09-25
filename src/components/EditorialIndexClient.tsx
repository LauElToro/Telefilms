'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import PublicPageHeader from '@/components/PublicPageHeader';
import SectionReveal from '@/components/SectionReveal';
import { PAGE_SHELL } from '@/constants/layout';
import type { Editorial } from '@/types';

type Props = {
  footer: ReactNode;
  editorials: Editorial[];
};

export default function EditorialIndexClient({ footer, editorials }: Props) {
  const t = useTranslations('pages.editorial');

  return (
    <InnerLayout footer={footer}>
      <main className="min-h-[50vh]">
        <PublicPageHeader title={t('title')} lead={t('lead')} />
        <section className={`${PAGE_SHELL} pb-16 md:pb-24`}>
          {editorials.length === 0 ? (
            <p className="border-t border-white/10 py-16 text-center text-base text-white/55">
              {t('empty')}
            </p>
          ) : (
            <SectionReveal className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 md:gap-7 lg:grid-cols-3">
              {editorials.map((editorial, index) => (
                <EditorialPreviewCard
                  key={editorial.id}
                  editorial={editorial}
                  index={index}
                  variant="plain"
                />
              ))}
            </SectionReveal>
          )}
        </section>
      </main>
    </InnerLayout>
  );
}
