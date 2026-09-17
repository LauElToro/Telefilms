'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

const KEY = 'df_cookie_consent';

export function hasAnalyticsConsent(country: string): boolean {
  if (country !== 'ES') return true;
  try {
    return localStorage.getItem(KEY) === 'accepted';
  } catch {
    return false;
  }
}

export default function CookieConsent() {
  const country = useLocale();
  const t = useTranslations('pages.cookies');
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (country !== 'ES') return;
    try {
      setShow(!localStorage.getItem(KEY));
    } catch {
      setShow(true);
    }
  }, [country]);

  function choose(value: 'accepted' | 'rejected') {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setShow(false);
    window.dispatchEvent(new Event('df-cookie-consent'));
  }

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[90] border-t border-white/15 bg-black/95 p-4 backdrop-blur">
      <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-white">{t('title')}</p>
          <p className="text-xs text-white/65">{t('body')}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => choose('rejected')} className="rounded-lg border border-white/20 px-3 py-2 text-xs text-white">
            {t('reject')}
          </button>
          <button type="button" onClick={() => choose('accepted')} className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-black">
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  );
}
