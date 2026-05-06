'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';

const heightPx = { xs: 32, sm: 36, md: 44, lg: 56 } as const;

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
  'h-full w-auto max-w-[min(100%,min(85vw,280px))] object-contain object-left md:max-w-[min(100%,360px)]';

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
      <span className="relative inline-flex h-full min-h-0 w-max max-w-full items-center">
        <Image
          src={LOGO_TELEFILMS_BLANCO}
          alt="Telefilms"
          width={480}
          height={120}
          priority={priority}
          className={`tf-logo-img tf-logo-img--dark ${imgSizing}`}
        />
        <Image
          src={LOGO_TELEFILMS_GRIS}
          alt=""
          width={480}
          height={120}
          priority={priority}
          aria-hidden
          className={`tf-logo-img tf-logo-img--light ${imgSizing}`}
        />
      </span>
    </Link>
  );
}
