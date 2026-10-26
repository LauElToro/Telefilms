'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { LOGO_SRC } from '@/components/Logo';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

/** `next/image` que, si la URL falta o no carga, muestra el logo sobre fondo oscuro en lugar del cuadro roto. */
export default function SafeImage({ src, className = '', fill, ...props }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps['src'] | null>(null);
  const missing = !src || failedSrc === src;

  if (missing) {
    return (
      <span
        aria-hidden
        className={`${fill ? 'absolute inset-0' : 'block h-full w-full'} flex items-center justify-center bg-linear-to-b from-[#0d0d2b] to-[#000019]`}
      >
        <Image src={LOGO_SRC} alt="" width={441} height={333} className="h-auto w-[38%] max-w-[120px] opacity-25" />
      </span>
    );
  }

  const srcText = typeof src === 'string' ? src : '';

  return (
    <Image
      {...props}
      src={src}
      fill={fill}
      className={className}
      unoptimized={Boolean(props.unoptimized) || shouldUnoptimizeRemoteImage(srcText)}
      onError={(event) => {
        setFailedSrc(src);
        props.onError?.(event);
      }}
    />
  );
}
