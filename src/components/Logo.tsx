'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useEffect, useState } from 'react';

/** Alturas para el isotipo vertical (diamante + wordmark). */
const heightPx = { xs: 44, sm: 48, md: 56, lg: 72 } as const;

export const LOGO_SRC = '/diamond-films-logo.png';

/** Compatibilidad con imports previos del logo horizontal. */
export const LOGO_HORIZONTAL_SRC = LOGO_SRC;

type LogoProps = {
  size?: keyof typeof heightPx;
  className?: string;
  priority?: boolean;
};

const imgSizing =
  'block h-full w-auto max-h-full max-w-[min(100%,148px)] object-contain object-left sm:max-w-[min(100%,168px)] md:max-w-[min(100%,188px)]';

type Theme = 'dark' | 'light';

function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'light' ? 'light' : 'dark';
}

export default function Logo({
  size = 'md',
  className = '',
  priority = false,
}: LogoProps) {
  const h = heightPx[size];
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const read = () => setTheme(getTheme());
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  return (
    <Link
      href="/"
      className={`relative inline-flex items-center shrink-0 ${className}`}
      style={{ height: h }}
    >
      <Image
        src={LOGO_SRC}
        alt="Diamond Films"
        width={441}
        height={333}
        priority={priority}
        className={`${imgSizing} ${theme === 'light' ? 'brightness-[0.22] contrast-125' : ''}`}
      />
    </Link>
  );
}
