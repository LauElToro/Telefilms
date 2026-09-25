'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';

type Props = {
  children: ReactNode;
  footer: ReactNode;
};

export default function InnerLayout({ children, footer }: Props) {
  const shell =
    'flex min-h-dvh flex-col bg-brand-ink text-[#F6F6F7] selection:bg-brand-highlight selection:text-brand-ink transition-colors duration-500';

  return (
    <div className={shell}>
      <Navbar />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <div className="shrink-0">{footer}</div>
    </div>
  );
}
