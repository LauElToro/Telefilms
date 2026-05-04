'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';

const heightPx = { xs: 32, sm: 36, md: 44, lg: 56 } as const;

type LogoProps = {
  size?: keyof typeof heightPx;
  className?: string;
  priority?: boolean;
};

/** Logo horizontal sin fondo (`public/LOGO_HORIZONTAL_TELEFILMS_FONDO_BLANCO_GRIS-removebg-preview.png`). */
export const LOGO_HORIZONTAL_SRC =
  '/LOGO_HORIZONTAL_TELEFILMS_FONDO_BLANCO_GRIS-removebg-preview.png';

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
