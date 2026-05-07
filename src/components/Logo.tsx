'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useEffect, useState } from 'react';

/** Alturas pensadas para navbar / cabecera (logo horizontal ~4:1). */
const heightPx = { xs: 28, sm: 30, md: 34, lg: 42 } as const;

/** Modo oscuro: texto blanco */
export const LOGO_TELEFILMS_BLANCO = '/LOGOTELEFILMS_BLANCO.png';

/** Modo claro: texto gris */
export const LOGO_TELEFILMS_GRIS = '/LOGOTELEFILMS_GRIS.png';

/** Compatibilidad (equivale al logo para fondos oscuros). */
export const LOGO_HORIZONTAL_SRC = LOGO_TELEFILMS_BLANCO;

type LogoProps = {
  size?: keyof typeof heightPx;
  className?: string;
  priority?: boolean;
};

const imgSizing =
  'block h-full w-auto max-h-full max-w-[min(100%,168px)] object-contain object-left sm:max-w-[min(100%,184px)] md:max-w-[min(100%,200px)]';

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

  const src = theme === 'light' ? LOGO_TELEFILMS_GRIS : LOGO_TELEFILMS_BLANCO;

  return (
    <Link
      href="/"
      className={`relative inline-flex items-center shrink-0 ${className}`}
      style={{ height: h }}
    >
      <Image
        src={src}
        alt="Telefilms"
        width={480}
        height={120}
        priority={priority}
        className={imgSizing}
      />
    </Link>
  );
}
