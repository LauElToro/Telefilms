'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';
import SocialLinks from '@/components/SocialLinks';
import NewsletterForm from '@/components/NewsletterForm';
import { EYEBROW } from '@/components/publicUi';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

const linkClass =
  'font-ui text-[11px] font-bold uppercase tracking-[0.16em] text-white/75 transition-colors hover:text-brand-highlight';

export default function Footer() {
  const t = useTranslations('footer');
  const tNews = useTranslations('pages.newsletter');
  const { social, contactPhone } = useSiteSettings();
  const hasSocial = Object.values(social ?? {}).some(Boolean);
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="border-t border-white/10 bg-brand-ink text-white">
      <div className={`${PAGE_SHELL} grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-16`}>
        <div className="grid content-start gap-10 sm:grid-cols-2 lg:grid-cols-1">
          {hasSocial ? (
            <div>
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-muted">
                {t('social')}
              </p>
              <SocialLinks social={social} className="mt-5 flex flex-wrap items-center gap-3" />
            </div>
          ) : null}

          <nav aria-label={t('links')}>
            <ul className="space-y-3">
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

        <section aria-labelledby="footer-newsletter-heading">
          <p className={EYEBROW}>{tNews('eyebrow')}</p>
          <h2
            id="footer-newsletter-heading"
            className="mt-2 font-ui text-xl font-bold tracking-tight text-white md:text-2xl"
          >
            {tNews('title')}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-white/55">{tNews('lead')}</p>
          <div className="mt-6">
            {subscribed ? (
              <p className="font-ui text-lg font-semibold text-white">{tNews('ok')}</p>
            ) : (
              <NewsletterForm variant="inline" onSuccess={() => setSubscribed(true)} />
            )}
          </div>
        </section>
      </div>
      <p className={`${PAGE_SHELL} border-t border-white/10 pb-36 pt-5 text-center text-[11px] tracking-[0.04em] text-brand-muted md:pb-5 md:text-left`}>
        {t('copyright')}
      </p>
    </footer>
  );
}
