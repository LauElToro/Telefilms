'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialNewsBanner from '@/components/EditorialNewsBanner';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import PublicPageHeader from '@/components/PublicPageHeader';
import SectionReveal from '@/components/SectionReveal';
import { PAGE_SHELL } from '@/constants/layout';
import type { Editorial } from '@/types';

const BANNER_COUNT = 3;

type Props = {
  footer: ReactNode;
  editorials: Editorial[];
};

export default function EditorialIndexClient({ footer, editorials }: Props) {
  const t = useTranslations('pages.editorial');
  const banner = editorials.slice(0, BANNER_COUNT);
  const rest = editorials.slice(BANNER_COUNT);

  return (
    <InnerLayout footer={footer}>
      <main className="min-h-[50vh]">
        <PublicPageHeader title={t('title')} lead={t('lead')} />
        {editorials.length === 0 ? (
          <p className={`${PAGE_SHELL} py-16 text-center text-base text-white/55`}>{t('empty')}</p>
        ) : (
          <div className={`${PAGE_SHELL} pb-16 md:pb-24`}>
            <EditorialNewsBanner items={banner} />
            {rest.length > 0 ? (
              <SectionReveal className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-16">
                {rest.map((editorial, index) => (
                  <EditorialPreviewCard
                    key={editorial.id}
                    editorial={editorial}
                    index={index}
                    variant="plain"
                  />
                ))}
              </SectionReveal>
            ) : null}
          </div>
        )}
      </main>
    </InnerLayout>
  );
}
