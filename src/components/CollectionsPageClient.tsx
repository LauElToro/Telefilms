'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { CollectionGrid } from '@/components/Editorial';
import { COLLECTIONS } from '@/data/mockData';
import { PAGE_SHELL } from '@/constants/layout';

type Props = {
  footer: ReactNode;
};

export default function CollectionsPageClient({ footer }: Props) {
  const t = useTranslations('pages.collections');

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-8 md:pt-32 md:pb-10`}>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            {t('title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed">
            {t('lead')}
          </p>
        </header>
        <CollectionGrid collections={COLLECTIONS} hideIntro />
      </main>
    </InnerLayout>
  );
}
