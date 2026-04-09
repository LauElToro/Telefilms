'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('locale');

  return (
    <div className="flex items-center gap-1 rounded-full border border-white/20 bg-brand-black/40 px-1 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
      <span className="sr-only">{t('language')}</span>
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => router.replace(pathname, { locale: loc })}
          className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-colors ${
            locale === loc
              ? 'bg-white text-brand-black'
              : 'text-white/80 hover:text-white'
          }`}
          aria-pressed={locale === loc}
          aria-label={loc === 'es' ? t('switchToEs') : t('switchToEn')}
        >
          {loc}
        </button>
      ))}
    </div>
  );
}
