'use client';

import { useTranslations } from 'next-intl';
import type { UiVersion } from '@/components/UiVersionProvider';
import { useUiVersion } from '@/components/UiVersionProvider';

const VERSIONS: UiVersion[] = ['v1', 'v2', 'v3'];

export default function UiVersionSwitcher() {
  const { version, setVersion } = useUiVersion();
  const t = useTranslations('uiVersion');
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const shell = isV3
    ? 'flex items-center gap-0.5 rounded-full border border-stone-300 bg-white/90 px-0.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-800 shadow-sm backdrop-blur-sm sm:gap-1 sm:px-1 sm:text-xs'
    : isV2
      ? 'flex items-center gap-0.5 rounded-sm border-2 border-[#040b14]/60 bg-white/95 px-0.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#040b14] shadow-sm backdrop-blur-sm sm:gap-1 sm:px-1 sm:text-xs'
      : 'flex items-center gap-0.5 rounded-full border border-white/20 bg-brand-black/40 px-0.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm sm:gap-1 sm:px-1 sm:text-xs';

  const active = isV3
    ? 'bg-amber-800 text-white'
    : isV2
      ? 'bg-[#040b14] text-white'
      : 'bg-white text-brand-black';

  const idle = isV3
    ? 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    : isV2
      ? 'text-[#040b14]/80 hover:bg-[#040b14]/10 hover:text-[#040b14]'
      : 'text-white/75 hover:bg-white/10 hover:text-white';

  return (
    <div className={shell} role="group" aria-label={t('aria')}>
      {VERSIONS.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => setVersion(v)}
          className={`rounded-full px-1.5 py-1 transition-colors duration-300 sm:px-2.5 sm:py-1 ${
            version === v ? active : idle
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
