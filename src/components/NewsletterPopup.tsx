'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import NewsletterForm from '@/components/NewsletterForm';
import Logo from '@/components/Logo';
import { COOKIE_CONSENT_EVENT, cookiesResolved } from '@/components/CookieConsent';
import { usePathname } from '@/i18n/navigation';

const SESSION_KEY = 'df_nl_session';

function alreadyDismissed() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export default function NewsletterPopup() {
  const t = useTranslations('pages.newsletter');
  const locale = useLocale();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setOpen(false);
      return;
    }
    if (alreadyDismissed()) return;

    const reveal = () => {
      if (alreadyDismissed() || !cookiesResolved(locale)) return;
      setOpen(true);
    };

    const timer = window.setTimeout(reveal, 900);
    const onCookies = () => {
      window.clearTimeout(timer);
      window.setTimeout(reveal, 400);
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, onCookies);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(COOKIE_CONSENT_EVENT, onCookies);
    };
  }, [locale, isHome]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => {
      const first = dialogRef.current?.querySelector<HTMLElement>('input, button');
      first?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function persistDismissed() {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* ignore */
    }
  }

  function close() {
    persistDismissed();
    setOpen(false);
  }

  function handleSuccess() {
    persistDismissed();
    setDone(true);
    window.setTimeout(() => setOpen(false), 2200);
  }

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          key="nl-root"
          className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <button
            type="button"
            aria-label={t('close')}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={close}
          />
          <m.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className="relative z-[1] max-h-[min(92dvh,36rem)] w-full max-w-[24rem] overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-[#111111] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 [scrollbar-width:thin]"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(ellipse_90%_90%_at_50%_-30%,rgba(0,114,206,0.32),transparent_68%)]"
            />
            <button
              type="button"
              onClick={close}
              aria-label={t('close')}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={16} strokeWidth={2.25} />
            </button>

            <div className="relative px-5 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6">
              <Logo size="xs" className="mb-4 pointer-events-none" />
              {done ? (
                <div className="py-8 text-center">
                  <p id={titleId} className="font-ui text-xl font-semibold tracking-tight text-white">
                    {t('ok')}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{t('okLead')}</p>
                </div>
              ) : (
                <>
                  <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-blue">
                    {t('eyebrow')}
                  </p>
                  <h2 id={titleId} className="mt-1.5 font-ui text-[1.45rem] font-semibold leading-tight tracking-tight text-white">
                    {t('title')}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/55">{t('lead')}</p>
                  <div className="mt-5">
                    <NewsletterForm onSuccess={handleSuccess} />
                  </div>
                </>
              )}
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
