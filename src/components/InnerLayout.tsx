'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';

type Props = {
  children: ReactNode;
  footer: ReactNode;
  /** Noticias: fondo gris #E2E2E5, no el azul de la página. */
  page?: 'news';
};

export default function InnerLayout({ children, footer, page }: Props) {
  const shell =
    page === 'news'
      ? 'flex min-h-dvh flex-col bg-[#e2e2e5] text-[#162745] selection:bg-brand-highlight selection:text-black'
      : 'flex min-h-dvh flex-col bg-brand-ink text-white selection:bg-brand-highlight selection:text-black transition-colors duration-500';

  return (
    <div className={shell} data-page={page}>
      <Navbar />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <div className="shrink-0">{footer}</div>
    </div>
  );
}
