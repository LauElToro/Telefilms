'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialNewsBanner from '@/components/EditorialNewsBanner';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import PublicPageHeader from '@/components/PublicPageHeader';
import SectionReveal from '@/components/SectionReveal';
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
    <InnerLayout footer={footer} page="news">
      <main className="min-h-[50vh]">
        <PublicPageHeader title={t('title')} lead={t('lead')} shellClassName="news-shell" />
        {editorials.length === 0 ? (
          <p className="news-shell py-16 text-center text-base text-[#162745]/70">{t('empty')}</p>
        ) : (
          <div className="news-shell pb-16 md:pb-24">
            <EditorialNewsBanner items={banner} />
            {rest.length > 0 ? (
              <SectionReveal className="mt-10 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 md:mt-14 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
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
