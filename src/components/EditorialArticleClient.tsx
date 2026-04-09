'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import InnerLayout from '@/components/InnerLayout';
import { EditorialSection } from '@/components/Editorial';
import { PAGE_SHELL } from '@/constants/layout';
import type { Editorial } from '@/types';

type Props = {
  editorial: Editorial;
  footer: ReactNode;
};

export default function EditorialArticleClient({ editorial, footer }: Props) {
  const t = useTranslations('pages.article');

  return (
    <InnerLayout footer={footer}>
      <div className={`${PAGE_SHELL} pt-28 pb-4 md:pt-32`}>
        <Link
          href="/editorial"
          className="inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
          {t('backToEditorial')}
        </Link>
      </div>
      <EditorialSection editorial={editorial} />
    </InnerLayout>
  );
}
