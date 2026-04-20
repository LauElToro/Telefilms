'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';

type Props = {
  children: ReactNode;
  footer: ReactNode;
};

export default function InnerLayout({ children, footer }: Props) {
  const shell =
    'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  return (
    <div className={shell}>
      <Navbar />
      {children}
      {footer}
    </div>
  );
}
