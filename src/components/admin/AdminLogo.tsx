'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export const LOGO_SRC = '/diamond-films-logo.png';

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

  return (
    <Link
      href="/"
      className={`relative inline-flex items-center shrink-0 ${className}`}
      style={{ height: 40 }}
      aria-label="Diamond Films"
    >
      <Image
        src={LOGO_SRC}
        alt="Diamond Films"
        width={441}
        height={333}
        priority
        className={`block h-full w-auto max-h-full max-w-[min(100%,168px)] object-contain object-left ${
          theme === 'light' ? 'brightness-[0.22] contrast-125' : ''
        }`}
      />
    </Link>
  );
}
