'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';

const heightPx = { xs: 32, sm: 36, md: 44, lg: 56 } as const;

type LogoProps = {
  size?: keyof typeof heightPx;
  className?: string;
  priority?: boolean;
};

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
        src="/telefilms-logo.webp"
        alt="Telefilms"
        width={320}
        height={140}
        priority={priority}
        className="h-full w-auto max-w-[min(100%,320px)] object-contain object-left"
      />
    </Link>
  );
}
