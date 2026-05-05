'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useLocaleTransitionOptional } from '@/components/LocaleTransitionProvider';

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('locale');
  const localeTx = useLocaleTransitionOptional();
  const [fallbackPending, startFallbackTransition] = useTransition();
  const isPending = localeTx?.isPending ?? fallbackPending;

  useEffect(() => {
    for (const loc of routing.locales) {
      if (loc !== locale) {
        router.prefetch(pathname, { locale: loc });
      }
    }
  }, [locale, pathname, router]);

  const shell =
    'flex items-center gap-1 rounded-full border border-white/20 bg-brand-black/40 px-1 py-0.5 text-xs font-medium text-white backdrop-blur-sm';

  const activeChip = 'bg-white text-brand-black';

  const idleChip = 'text-white/80 hover:text-white';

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
