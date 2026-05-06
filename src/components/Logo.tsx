'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';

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
      <span className="tf-logo-stack relative h-full min-h-0 max-w-full">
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
