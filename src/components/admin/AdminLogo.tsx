'use client';

import Image from 'next/image';
import Link from 'next/link';

/** Logo simple para /admin (sin next-intl). */
const LOGO_SRC = '/LOGOTELEFILMS_BLANCO.png';

export default function AdminLogo({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`relative inline-flex items-center shrink-0 ${className}`}
      style={{ height: 28 }}
      aria-label="Telefilms"
    >
      <Image
        src={LOGO_SRC}
        alt="Telefilms"
        width={480}
        height={120}
        priority
        className="block h-full w-auto max-h-full max-w-[min(100%,168px)] object-contain object-left"
      />
    </Link>
  );
}

