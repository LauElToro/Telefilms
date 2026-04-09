'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';

type Props = {
  children: ReactNode;
  footer: ReactNode;
};

export default function InnerLayout({ children, footer }: Props) {
  return (
    <div className="min-h-screen bg-brand-black selection:bg-brand-blue selection:text-white transition-colors duration-500">
      <Navbar />
      {children}
      {footer}
    </div>
  );
}
