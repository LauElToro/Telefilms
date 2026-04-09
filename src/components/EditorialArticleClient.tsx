'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import InnerLayout from '@/components/InnerLayout';
import { EditorialSection } from '@/components/Editorial';
import { PAGE_SHELL } from '@/constants/layout';
import type { Editorial } from '@/types';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  editorial: Editorial;
  footer: ReactNode;
};

export default function EditorialArticleClient({ editorial, footer }: Props) {
  const t = useTranslations('pages.article');
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const back = isV3
    ? 'inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-amber-900 transition-colors'
    : isV2
      ? 'inline-flex items-center gap-2 text-sm font-bold text-[#040b14] hover:text-white drop-shadow-sm transition-colors'
      : 'inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-colors';

  return (
    <InnerLayout footer={footer}>
      <div className={`${PAGE_SHELL} pt-28 pb-4 md:pt-32`}>
        <Link href="/editorial" className={back}>
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
          {t('backToEditorial')}
        </Link>
      </div>
      <EditorialSection editorial={editorial} />
    </InnerLayout>
  );
}
