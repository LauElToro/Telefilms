'use client';

import { useTranslations } from 'next-intl';
import { Instagram, Twitter, Youtube, Facebook } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

export default function Footer() {
  const t = useTranslations('footer');
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const shell = isV3
    ? 'bg-stone-200/80 pt-20 pb-10 border-t border-stone-300 transition-colors duration-500'
    : isV2
      ? 'bg-[#0096ff] pt-20 pb-10 border-t border-[#040b14]/35 transition-colors duration-500'
      : 'bg-[#050505] pt-20 pb-10 border-t border-white/5 transition-colors duration-500';

  const muted = isV3 ? 'text-stone-600' : isV2 ? 'text-white/90 drop-shadow-sm' : 'text-white/85';
  const heading = isV3 ? 'text-stone-500' : isV2 ? 'text-[#040b14]' : 'text-white/90';
  const linkHover = isV3
    ? 'hover:text-amber-800'
    : isV2
      ? 'hover:text-[#040b14]'
      : 'hover:text-brand-blue';
  const socialIcon = isV3
    ? `text-stone-700 ${linkHover}`
    : isV2
      ? `text-white drop-shadow-sm ${linkHover}`
      : `text-white ${linkHover}`;
  const bottomBar = isV3
    ? 'border-stone-300 text-stone-500'
    : isV2
      ? 'border-[#040b14]/25 text-white/90'
      : 'border-white/5 text-white/80';

  return (
    <footer className={shell}>
      <div className={`${PAGE_SHELL} grid md:grid-cols-4 gap-12 mb-20`}>
        <div className="col-span-1 md:col-span-2">
          <div className="mb-6">
            <Logo size="lg" />
          </div>
          <p className={`${muted} max-w-sm mb-8 leading-relaxed`}>{t('tagline')}</p>
          <div
            className={`flex items-center gap-6 ${isV3 ? 'text-stone-700' : isV2 ? 'text-white' : 'text-white'}`}
          >
            <a href="#" className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}>
              <Instagram size={20} />
            </a>
            <a href="#" className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}>
              <Twitter size={20} />
            </a>
            <a href="#" className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}>
              <Youtube size={20} />
            </a>
            <a href="#" className={`inline-block transition-transform hover:scale-110 ${socialIcon}`}>
              <Facebook size={20} />
            </a>
          </div>
        </div>

        <div>
          <h4 className={`font-bold mb-6 uppercase tracking-widest text-xs ${heading}`}>
            {t('platform')}
          </h4>
          <ul
            className={`flex flex-col gap-4 text-sm font-medium ${isV3 ? 'text-stone-800' : isV2 ? 'text-white drop-shadow-sm' : 'text-white/90'}`}
          >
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
          <ul
            className={`flex flex-col gap-4 text-sm font-medium ${isV3 ? 'text-stone-800' : isV2 ? 'text-white drop-shadow-sm' : 'text-white/90'}`}
          >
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
