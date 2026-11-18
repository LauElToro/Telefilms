'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { COOKIE_CONSENT_EVENT, hasAnalyticsConsent } from '@/components/CookieConsent';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

function ensureFbq() {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  window.fbq = fbq;
  window._fbq = fbq;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/es_ES/fbevents.js';
  document.head.appendChild(script);
}

export default function MetaPixel({ pixelId, country }: { pixelId: string; country: string }) {
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setAllowed(hasAnalyticsConsent(country));
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, [country]);

  useEffect(() => {
    if (!allowed || !/^\d+$/.test(pixelId)) return;
    ensureFbq();
    window.fbq?.('init', pixelId);
    setReady(true);
  }, [allowed, pixelId]);

  useEffect(() => {
    if (!ready) return;
    window.fbq?.('track', 'PageView');
  }, [ready, pathname, pixelId]);

  return null;
}
