'use client';

import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { PAGE_SHELL } from '@/constants/layout';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

export default function Footer() {
  const t = useTranslations('footer');
  const { contactEmail } = useSiteSettings();
  const mailHref = `mailto:${contactEmail}`;

  return (
    <footer className="border-t border-white/10 bg-[#050505] pt-14 pb-10 transition-colors duration-500">
      <div
        className={`${PAGE_SHELL} flex flex-col items-center justify-center gap-6 text-center md:flex-row md:justify-between md:text-left`}
      >
        <a
          href={mailHref}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-brand-blue/50 hover:bg-brand-blue/15 hover:text-brand-blue"
        >
          <Mail className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
          <span className="break-all">{contactEmail}</span>
        </a>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/45">
          {t('copyright')}
        </p>
      </div>
    </footer>
  );
}
