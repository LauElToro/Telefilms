'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { CollectionGrid } from '@/components/Editorial';
import { PAGE_SHELL } from '@/constants/layout';
import type { Collection } from '@/types';

type Props = {
  footer: ReactNode;
  collections: Collection[];
};

export default function CollectionsPageClient({ footer, collections }: Props) {
  const t = useTranslations('pages.collections');

  const h1 = 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-8 md:pt-32 md:pb-10`}>
          <h1 className={h1}>{t('title')}</h1>
          <p className={lead}>{t('lead')}</p>
        </header>
        {collections.length > 0 ? (
          <CollectionGrid collections={collections} hideIntro />
        ) : (
          <p className={`${PAGE_SHELL} pb-24 text-white/70 md:text-lg`}>{t('empty')}</p>
        )}
      </main>
    </InnerLayout>
  );
}
