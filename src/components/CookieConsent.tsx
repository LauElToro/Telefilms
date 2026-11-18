'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';

export const COOKIE_CONSENT_KEY = 'df_cookie_consent';
const COOKIE_CONSENT_AT_KEY = 'df_cookie_consent_at';
export const COOKIE_CONSENT_EVENT = 'df-cookie-consent';
export const COOKIE_CONSENT_OPEN_EVENT = 'df-open-cookie-consent';

/** La AEPD pide volver a preguntar como máximo cada 24 meses; usamos 12. */
const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/** Páginas que hay que poder leer antes de elegir: ahí el aviso no bloquea la pantalla. */
const READABLE_WHILE_PENDING = ['/cookie-policy', '/privacy-policy', '/eliminacion-datos-meta'];

export function requiresCookieConsent(country?: string | null): boolean {
  return (country ?? '').toUpperCase() === 'ES';
}

export function readCookieConsent(): 'accepted' | 'rejected' | null {
  try {
    const value = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (value !== 'accepted' && value !== 'rejected') return null;
    const at = Number(localStorage.getItem(COOKIE_CONSENT_AT_KEY));
    if (!Number.isFinite(at) || at <= 0) {
      localStorage.setItem(COOKIE_CONSENT_AT_KEY, String(Date.now()));
      return value;
    }
    return Date.now() - at > CONSENT_MAX_AGE_MS ? null : value;
  } catch {
    return null;
  }
}

export function cookiesResolved(country?: string | null): boolean {
  if (!requiresCookieConsent(country)) return true;
  return readCookieConsent() !== null;
}

export function hasAnalyticsConsent(country?: string | null): boolean {
  if (!requiresCookieConsent(country)) return true;
  return readCookieConsent() === 'accepted';
}

export function openCookieConsent() {
  window.dispatchEvent(new Event(COOKIE_CONSENT_OPEN_EVENT));
}

export default function CookieConsent() {
  const t = useTranslations('pages.cookies');
  const locale = useLocale();
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const blocking = pending && !READABLE_WHILE_PENDING.includes(pathname);

  useEffect(() => {
    const isPending = requiresCookieConsent(locale) && readCookieConsent() === null;
    setShow(isPending);
    setPending(isPending);

    const open = () => {
      setShow(true);
      setPending(requiresCookieConsent(locale) && readCookieConsent() === null);
    };
    window.addEventListener(COOKIE_CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(COOKIE_CONSENT_OPEN_EVENT, open);
  }, [locale]);

  useEffect(() => {
    if (!blocking || !show) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [blocking, show]);

  function choose(value: 'accepted' | 'rejected') {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, value);
      localStorage.setItem(COOKIE_CONSENT_AT_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    setPending(false);
    setShow(false);
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
  }

  if (!show) return null;

  return (
    <div className={pending && !blocking ? 'fixed inset-x-0 bottom-20 z-[90]' : 'fixed inset-0 z-[90]'}>
      {blocking ? (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
      ) : !pending ? (
        <button
          type="button"
          aria-label={t('close')}
          className="absolute inset-0 bg-black/40"
          onClick={() => setShow(false)}
        />
      ) : null}
      <div
        role="dialog"
        aria-modal={blocking}
        aria-labelledby="cookie-consent-title"
        aria-describedby="cookie-consent-body"
        className={`${pending && !blocking ? 'relative' : 'absolute inset-x-0 bottom-20'} border-t border-white/12 bg-[#050505]/96 p-4 pb-5 shadow-[0_-24px_80px_-28px_rgba(0,0,0,0.85)] backdrop-blur-md`}
      >
        <div className={`${PAGE_SHELL} flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8`}>
          <div className="min-w-0 max-w-2xl">
            <p id="cookie-consent-title" className="font-ui text-sm font-semibold text-white">
              {t('title')}
            </p>
            <p id="cookie-consent-body" className="mt-1 font-sans text-xs leading-relaxed text-white/65">
              {t('body')}{' '}
              <Link
                href="/cookie-policy"
                className="underline decoration-white/30 underline-offset-2 transition-colors hover:text-white hover:decoration-white/70"
              >
                {t('policy')}
              </Link>
              {' · '}
              <Link
                href="/privacy-policy"
                className="underline decoration-white/30 underline-offset-2 transition-colors hover:text-white hover:decoration-white/70"
              >
                {t('privacy')}
              </Link>
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => choose('rejected')}
              className="rounded-full border border-white/20 px-4 py-2.5 font-sans text-xs font-normal text-white/85 transition-colors hover:border-white/40 hover:bg-white/8 hover:text-white"
            >
              {t('reject')}
            </button>
            <button
              type="button"
              onClick={() => choose('accepted')}
              className="rounded-full bg-white px-4 py-2.5 font-sans text-xs font-normal text-black transition-colors hover:bg-brand-highlight hover:text-black"
            >
              {t('accept')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
