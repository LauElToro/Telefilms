'use client';

import { useTranslations } from 'next-intl';
import { PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';

export default function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="border-t border-white/10 bg-[#050505] py-10 transition-colors duration-500">
      <div className={PAGE_SHELL}>
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
              Telefilms Group
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-white/45">
              {t('copyrightPrefix')}
            </p>
          </div>

          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-center md:justify-end"
          >
            <Link
              href="/terms-of-use"
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:text-white focus-visible:underline"
            >
              {t('terms')}
            </Link>
            <span className="hidden h-3 w-px bg-white/15 md:block" aria-hidden />
            <Link
              href="/privacy-policy"
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:text-white focus-visible:underline"
            >
              {t('privacy')}
            </Link>
          </nav>
        </div>

        <div className="mt-8 h-px w-full bg-white/10" aria-hidden />
        <p className="mt-6 text-center text-[10px] font-medium tracking-widest text-white/35 md:text-left">
          {t('copyrightPrefix')}
        </p>
      </div>
    </footer>
  );
}
