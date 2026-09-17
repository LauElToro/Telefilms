'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import PublicPageHeader from '@/components/PublicPageHeader';
import { CollectionGrid } from '@/components/Editorial';
import { PAGE_SHELL } from '@/constants/layout';
import type { Collection } from '@/types';

type Props = {
  footer: ReactNode;
  collections: Collection[];
};

export default function CollectionsPageClient({ footer, collections }: Props) {
  const t = useTranslations('pages.collections');

  return (
    <InnerLayout footer={footer}>
      <main>
        <PublicPageHeader title={t('title')} lead={t('lead')} />
        {collections.length > 0 ? (
          <CollectionGrid collections={collections} hideIntro />
        ) : (
          <p className={`${PAGE_SHELL} pb-24 text-white/55 md:text-lg`}>{t('empty')}</p>
        )}
      </main>
    </InnerLayout>
  );
}
