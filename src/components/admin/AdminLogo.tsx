'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/** Modo oscuro: texto blanco */
export const LOGO_TELEFILMS_BLANCO = '/LOGOTELEFILMS_BLANCO.png';

/** Modo claro: texto gris */
export const LOGO_TELEFILMS_GRIS = '/LOGOTELEFILMS_GRIS.png';

type Theme = 'dark' | 'light';

function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'light' ? 'light' : 'dark';
}

export default function AdminLogo({ className = '' }: { className?: string }) {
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
      style={{ height: 28 }}
      aria-label="Telefilms"
    >
      <Image
        src={src}
        alt="Telefilms"
        width={480}
        height={120}
        priority
        className="block h-full w-auto max-h-full max-w-[min(100%,168px)] object-contain object-left"
      />
    </Link>
  );
}

