'use client';

import { useTranslations } from 'next-intl';
import { Instagram, Twitter, Youtube, Facebook, Linkedin } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

export default function Footer() {
  const t = useTranslations('footer');
  const { social } = useSiteSettings();

  const shell =
    'bg-[#050505] pt-20 pb-10 border-t border-white/5 transition-colors duration-500';

  const muted = 'text-white/85';
  const heading = 'text-white/90';
  const linkHover = 'hover:text-brand-blue';
  const socialIcon = `text-white ${linkHover}`;
  const bottomBar = 'border-white/5 text-white/80';

  return (
    <footer className={shell}>
      <div className={`${PAGE_SHELL} grid md:grid-cols-4 gap-12 mb-20`}>
        <div className="col-span-1 md:col-span-2">
          <div className="mb-6">
            <Logo size="lg" />
          </div>
          <p className={`${muted} max-w-sm mb-8 leading-relaxed`}>{t('tagline')}</p>
          <div className="flex flex-wrap items-center gap-6 text-white">
            {social.instagram ? (
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}
                aria-label="Instagram"
              >
                <Instagram size={20} />
              </a>
            ) : null}
            {social.twitter ? (
              <a
                href={social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}
                aria-label="X / Twitter"
              >
                <Twitter size={20} />
              </a>
            ) : null}
            {social.youtube ? (
              <a
                href={social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}
                aria-label="YouTube"
              >
                <Youtube size={20} />
              </a>
            ) : null}
            {social.facebook ? (
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}
                aria-label="Facebook"
              >
                <Facebook size={20} />
              </a>
            ) : null}
            {social.tiktok ? (
              <a
                href={social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block h-5 w-5 transition-transform hover:scale-110 ${socialIcon}`}
                aria-label="TikTok"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
            ) : null}
            {social.linkedin ? (
              <a
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}
                aria-label="LinkedIn"
              >
                <Linkedin size={20} />
              </a>
            ) : null}
          </div>
        </div>

        <div>
          <h4 className={`font-bold mb-6 uppercase tracking-widest text-xs ${heading}`}>
            {t('platform')}
          </h4>
          <ul className="flex flex-col gap-4 text-sm font-medium text-white/90">
            <li>
              <Link
                href="/browse"
                className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}
              >
                {t('browseLibrary')}
              </Link>
            </li>
            <li>
              <Link
                href="/collections"
                className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}
              >
                {t('collections')}
              </Link>
            </li>
            <li>
              <Link
                href="/editorial"
                className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}
              >
                {t('editorial')}
              </Link>
            </li>
            <li>
              <a href="#" className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}>
                {t('giftCards')}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className={`font-bold mb-6 uppercase tracking-widest text-xs ${heading}`}>
            {t('support')}
          </h4>
          <ul className="flex flex-col gap-4 text-sm font-medium text-white/90">
            <li>
              <a href="#" className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}>
                {t('help')}
              </a>
            </li>
            <li>
              <a href="#" className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}>
                {t('terms')}
              </a>
            </li>
            <li>
              <a href="#" className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}>
                {t('privacy')}
              </a>
            </li>
            <li>
              <a href="#" className={`hover:translate-x-1 inline-block transition-transform ${linkHover}`}>
                {t('cookies')}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        className={`${PAGE_SHELL} pt-10 border-t flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-bold uppercase tracking-widest ${bottomBar}`}
      >
        <p>{t('copyright')}</p>
        <div className="flex items-center gap-8">
          <span>{t('madeForCinema')}</span>
          <span>{t('uhd')}</span>
          <span>{t('atmos')}</span>
        </div>
      </div>
    </footer>
  );
}
