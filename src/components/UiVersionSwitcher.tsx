'use client';

import { useTranslations } from 'next-intl';
import type { UiVersion } from '@/components/UiVersionProvider';
import { useUiVersion } from '@/components/UiVersionProvider';

const VERSIONS: UiVersion[] = ['v1', 'v2', 'v3'];

export default function UiVersionSwitcher() {
  const { version, setVersion } = useUiVersion();
  const t = useTranslations('uiVersion');

  return (
    <div
      className="flex items-center gap-0.5 rounded-full border border-white/20 bg-brand-black/40 px-0.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm sm:gap-1 sm:px-1 sm:text-xs"
      role="group"
      aria-label={t('aria')}
    >
      {VERSIONS.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => setVersion(v)}
          className={`rounded-full px-1.5 py-1 transition-colors duration-300 sm:px-2.5 sm:py-1 ${
            version === v
              ? 'bg-white text-brand-black'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          }`}
          aria-pressed={version === v}
          aria-label={t(`v${v.slice(1)}Aria`)}
        >
          {t(`v${v.slice(1)}`)}
        </button>
      ))}
    </div>
  );
}
