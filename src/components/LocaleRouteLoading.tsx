'use client';

import { useTranslations } from 'next-intl';

import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';

export default function LocaleRouteLoading() {
  const t = useTranslations('loading');

  return (
    <div
      className={`${PAGE_SHELL} flex min-h-[min(72vh,640px)] flex-col items-center justify-center py-14 max-md:pt-[max(1rem,env(safe-area-inset-top,0px))] md:py-20`}
    >
      <div
        aria-busy="true"
        aria-live="polite"
        className="flex flex-col items-center gap-8"
      >
        <div className="flex justify-center origin-center scale-110 md:scale-[1.2] motion-reduce:scale-100">
          <Logo priority size="lg" className="min-w-0" />
        </div>
        <span className="text-sm text-white/45">{t('message')}</span>
      </div>
    </div>
  );
}
