'use client';

import { useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/navigation';

const CLICK_THROTTLE_MS = 400;

export default function PublicAnalytics() {
  const pathname = usePathname();
  const locale = useLocale();
  const lastClick = useRef(0);

  useEffect(() => {
    if (!pathname?.startsWith('/')) return;
    if (pathname.includes('/admin')) return;

    const path = `/${locale}${pathname === '/' ? '' : pathname}`;
    fetch('/api/analytics/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pageview', path, locale }),
    }).catch(() => {});
  }, [pathname, locale]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (pathname?.includes('/admin')) return;

    const path = `/${locale}${pathname === '/' ? '' : pathname ?? ''}`;

    const onPointer = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const now = Date.now();
      if (now - lastClick.current < CLICK_THROTTLE_MS) return;
      lastClick.current = now;
      const normX = e.clientX / Math.max(window.innerWidth, 1);
      const normY = e.clientY / Math.max(window.innerHeight, 1);
      fetch('/api/analytics/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'click',
          path,
          locale,
          normX,
          normY,
          viewportW: window.innerWidth,
          viewportH: window.innerHeight,
        }),
      }).catch(() => {});
    };

    window.addEventListener('pointerdown', onPointer, true);
    return () => window.removeEventListener('pointerdown', onPointer, true);
  }, [pathname, locale]);

  return null;
}
