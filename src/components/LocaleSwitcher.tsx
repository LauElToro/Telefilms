'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useLocaleTransitionOptional } from '@/components/LocaleTransitionProvider';
import { useUiVersion } from '@/components/UiVersionProvider';

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('locale');
  const localeTx = useLocaleTransitionOptional();
  const [fallbackPending, startFallbackTransition] = useTransition();
  const isPending = localeTx?.isPending ?? fallbackPending;
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const shell = isV3
    ? 'flex items-center gap-1 rounded-full border border-stone-300 bg-white/90 px-1 py-0.5 text-xs font-medium text-stone-800 shadow-sm backdrop-blur-sm'
    : isV2
      ? 'flex items-center gap-1 rounded-sm border-2 border-[#040b14]/70 bg-white/95 px-1 py-0.5 text-xs font-bold text-[#040b14] shadow-sm backdrop-blur-sm'
      : 'flex items-center gap-1 rounded-full border border-white/20 bg-brand-black/40 px-1 py-0.5 text-xs font-medium text-white backdrop-blur-sm';

  const activeChip = isV3
    ? 'bg-amber-800 text-white'
    : isV2
      ? 'bg-[#040b14] text-white'
      : 'bg-white text-brand-black';

  const idleChip = isV3
    ? 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    : isV2
      ? 'text-[#040b14]/75 hover:text-[#040b14] hover:bg-[#040b14]/10'
      : 'text-white/80 hover:text-white';

  const runNav = (fn: () => void) => {
    if (localeTx) {
      localeTx.runWithLocaleTransition(fn);
    } else {
      startFallbackTransition(fn);
    }
  };

  return (
    <div className={shell}>
      <span className="sr-only">{t('language')}</span>
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          disabled={isPending}
          onMouseEnter={() => {
            if (loc !== locale && !isPending) {
              router.prefetch(pathname, { locale: loc });
            }
          }}
          onFocus={() => {
            if (loc !== locale && !isPending) {
              router.prefetch(pathname, { locale: loc });
            }
          }}
          onClick={() => {
            if (loc === locale || isPending) return;
            runNav(() => {
              router.replace(pathname, { locale: loc, scroll: false });
            });
          }}
          className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-colors ${
            locale === loc ? activeChip : idleChip
          } ${isPending ? 'cursor-wait opacity-80' : ''} disabled:cursor-wait`}
          aria-pressed={locale === loc}
          aria-busy={isPending}
          aria-label={loc === 'es' ? t('switchToEs') : t('switchToEn')}
        >
          {loc}
        </button>
      ))}
    </div>
  );
}
