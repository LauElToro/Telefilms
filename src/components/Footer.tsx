'use client';

import { useTranslations } from 'next-intl';
import { PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';
import SocialLinks from '@/components/SocialLinks';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

const legalClass =
  'text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50';

const contactClass =
  'text-[10px] font-semibold tracking-[0.08em] text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50';

export default function Footer() {
  const t = useTranslations('footer');
  const { social, contactPhone } = useSiteSettings();

  return (
    <footer className="bg-[#0a1120] text-white">
      <div className={PAGE_SHELL}>
        <div className="flex flex-col gap-6 border-t border-white/10 py-8 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <SocialLinks social={social} />
          <nav className="flex flex-wrap items-center gap-6 sm:justify-end sm:gap-7">
            {contactPhone ? (
              <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className={contactClass}>
                {contactPhone}
              </a>
            ) : null}
            <Link href="/contact" className={contactClass}>
              {t('contact')}
            </Link>
            <Link href="/terms-of-use" className={legalClass}>
              {t('terms')}
            </Link>
            <Link href="/privacy-policy" className={legalClass}>
              {t('privacy')}
            </Link>
            <Link href="/cookie-policy" className={legalClass}>
              {t('cookies')}
            </Link>
          </nav>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-[10px] font-medium tracking-[0.04em] text-white/60 sm:text-left">
          {t('copyright')}
        </p>
      </div>
    </footer>
  );
}
