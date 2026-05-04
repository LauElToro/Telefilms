'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';

const heightPx = { xs: 32, sm: 36, md: 44, lg: 56 } as const;

type LogoProps = {
  size?: keyof typeof heightPx;
  className?: string;
  priority?: boolean;
};

/** Logo horizontal en `public/logo-telefilms-horizontal-fondo-negro.png` (sin espacios para evitar 404 en `next/image`). */
const LOGO_HORIZONTAL_SRC = '/logo-telefilms-horizontal-fondo-negro.png';

export default function Logo({
  size = 'md',
  className = '',
  priority = false,
}: LogoProps) {
  const h = heightPx[size];
  return (
    <Link
      href="/"
      className={`relative inline-flex items-center shrink-0 ${className}`}
      style={{ height: h }}
    >
      <Image
        src={LOGO_HORIZONTAL_SRC}
        alt="Telefilms"
        width={480}
        height={120}
        priority={priority}
        className="h-full w-auto max-w-[min(100%,min(85vw,280px))] object-contain object-left md:max-w-[min(100%,360px)]"
      />
    </Link>
  );
}
