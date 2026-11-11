'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { COOKIE_CONSENT_EVENT, hasAnalyticsConsent } from '@/components/CookieConsent';
import { rememberSessionUtm, stripUtm, utmFromSearch } from '@/lib/utm';

const CLICK_THROTTLE_MS = 400;
const PATH_MAX = 480;

function buildAnalyticsPath(locale: string, pathname: string, search: string): string {
  const base = `/${locale}${pathname === '/' ? '' : pathname}`;
  const qs = stripUtm(search.trim());
  const full = qs ? `${base}?${qs}` : base;
  return full.length > PATH_MAX ? full.slice(0, PATH_MAX) : full;
}

export default function PublicAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const lastClick = useRef(0);
  const qs = searchParams?.toString() ?? '';
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const sync = () => setAllowed(hasAnalyticsConsent(locale));
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, [locale]);

  useEffect(() => {
    if (!allowed) return;
    if (!pathname?.startsWith('/')) return;
    if (pathname.includes('/admin')) return;

    const path = buildAnalyticsPath(locale, pathname, qs);
    const utm = utmFromSearch(qs);
    if (utm) rememberSessionUtm(utm);
    fetch('/api/analytics/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pageview', path, locale, utm }),
    }).catch(() => {});
  }, [allowed, pathname, locale, qs]);

  useEffect(() => {
    if (!allowed) return;
    if (typeof window === 'undefined') return;
    if (pathname?.includes('/admin')) return;

    const path = buildAnalyticsPath(locale, pathname ?? '', qs);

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
  }, [allowed, pathname, locale, qs]);

  return null;
}
