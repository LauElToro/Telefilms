'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  children: ReactNode;
  footer: ReactNode;
};

export default function InnerLayout({ children, footer }: Props) {
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const shell =
    isV3
      ? 'min-h-screen bg-stone-100 text-stone-900 selection:bg-amber-200 selection:text-stone-900 transition-colors duration-500'
      : isV2
        ? 'min-h-screen bg-[#0096ff] text-white selection:bg-[#040b14] selection:text-[#0096ff] transition-colors duration-500'
        : 'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  return (
    <div className={shell}>
      <Navbar />
      {children}
      {footer}
    </div>
  );
}
