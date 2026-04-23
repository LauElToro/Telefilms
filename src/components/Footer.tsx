'use client';

import { useTranslations } from 'next-intl';
import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';

const navLinkClass =
  'text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50';

const legalClass =
  'text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50';

export default function Footer() {
  const t = useTranslations('footer');
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0a1120] text-white transition-colors duration-500">
      <div className={PAGE_SHELL}>
        <div className="flex flex-col items-center gap-5 border-b border-white/10 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-4 md:py-5">
          <div className="shrink-0 self-center sm:self-auto">
            <Logo
              size="xs"
              className="min-w-0 opacity-95 transition-opacity hover:opacity-100"
            />
          </div>
          <nav
            aria-label={t('navAria')}
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:justify-end sm:pl-4"
          >
            <Link href="/" className={navLinkClass}>
              {t('navHome')}
            </Link>
            <Link href="/browse" className={navLinkClass}>
              {t('navCatalog')}
            </Link>
            <Link href="/editorial" className={navLinkClass}>
              {t('navNews')}
            </Link>
          </nav>
        </div>

        <div className="flex flex-col items-center justify-between gap-2.5 py-3.5 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-center text-[10px] font-medium uppercase tracking-[0.1em] text-white/60 sm:text-left">
            {t('copyright', { year })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:shrink-0 sm:gap-7">
            <Link href="/terms-of-use" className={legalClass}>
              {t('terms')}
            </Link>
            <Link href="/privacy-policy" className={legalClass}>
              {t('privacy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
