'use client';

import { useTranslations } from 'next-intl';
import { PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';
import SocialLinks from '@/components/SocialLinks';
import HomeNewsletter from '@/components/HomeNewsletter';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

const linkClass =
  'font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75 transition-colors hover:text-brand-highlight';

export default function Footer() {
  const t = useTranslations('footer');
  const { social, contactPhone } = useSiteSettings();
  const hasSocial = Object.values(social ?? {}).some(Boolean);

  return (
    <>
      <HomeNewsletter />
      <footer className="border-t border-white/10 bg-brand-ink text-white">
        <div
          className={`${PAGE_SHELL} grid gap-12 py-12 md:gap-10 md:py-16 ${
            hasSocial ? 'md:grid-cols-2' : ''
          }`}
        >
        {hasSocial ? (
          <div>
            <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-muted">
              {t('social')}
            </p>
            <SocialLinks social={social} className="mt-5 flex flex-wrap items-center gap-3" />
          </div>
        ) : null}

        <nav aria-label={t('links')}>
          <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-muted">
            {t('links')}
          </p>
          <ul className="mt-5 space-y-3">
            <li>
              <Link href="/about" className={linkClass}>
                {t('about')}
              </Link>
            </li>
            <li>
              <Link href="/terms-of-use" className={linkClass}>
                {t('terms')}
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className={linkClass}>
                {t('privacy')}
              </Link>
            </li>
            <li>
              <Link href="/cookie-policy" className={linkClass}>
                {t('cookies')}
              </Link>
            </li>
            <li>
              <Link href="/editorial" className={linkClass}>
                {t('news')}
              </Link>
            </li>
            <li>
              <Link href="/contact" className={linkClass}>
                {t('contact')}
              </Link>
            </li>
            {contactPhone ? (
              <li>
                <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className={linkClass}>
                  {contactPhone}
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
        </div>
        <p className={`${PAGE_SHELL} border-t border-white/10 pb-36 pt-5 text-center text-[11px] tracking-[0.04em] text-brand-muted md:pb-5 md:text-left`}>
          {t('copyright')}
        </p>
      </footer>
    </>
  );
}
