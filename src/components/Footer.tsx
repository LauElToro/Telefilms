import { getTranslations } from 'next-intl/server';
import { Instagram, Twitter, Youtube, Facebook } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';

export default async function Footer() {
  const t = await getTranslations('footer');

  return (
    <footer className="bg-brand-black pt-20 pb-10 border-t border-white/5 transition-colors duration-500">
      <div className={`${PAGE_SHELL} grid md:grid-cols-4 gap-12 mb-20`}>
        <div className="col-span-1 md:col-span-2">
          <div className="mb-6">
            <Logo size="lg" />
          </div>
          <p className="text-white/85 max-w-sm mb-8 leading-relaxed">
            {t('tagline')}
          </p>
          <div className="flex items-center gap-6 text-white">
            <a
              href="#"
              className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"
            >
              <Instagram size={20} />
            </a>
            <a
              href="#"
              className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"
            >
              <Twitter size={20} />
            </a>
            <a
              href="#"
              className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"
            >
              <Youtube size={20} />
            </a>
            <a
              href="#"
              className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"
            >
              <Facebook size={20} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold mb-6 uppercase tracking-widest text-xs">
            {t('platform')}
          </h4>
          <ul className="flex flex-col gap-4 text-white/90 text-sm font-medium">
            <li>
              <Link
                href="/browse"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('browseLibrary')}
              </Link>
            </li>
            <li>
              <Link
                href="/collections"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('collections')}
              </Link>
            </li>
            <li>
              <Link
                href="/editorial"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('editorial')}
              </Link>
            </li>
            <li>
              <a
                href="#"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('giftCards')}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 uppercase tracking-widest text-xs">
            {t('support')}
          </h4>
          <ul className="flex flex-col gap-4 text-white/90 text-sm font-medium">
            <li>
              <a
                href="#"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('help')}
              </a>
            </li>
            <li>
              <a
                href="#"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('terms')}
              </a>
            </li>
            <li>
              <a
                href="#"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('privacy')}
              </a>
            </li>
            <li>
              <a
                href="#"
                className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform"
              >
                {t('cookies')}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        className={`${PAGE_SHELL} pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-white/80`}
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
