'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { Search, Menu, X, ArrowRight, Loader2 } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';
import Logo from '@/components/Logo';
import { Link, useRouter } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import ThemeToggle from '@/components/ThemeToggle';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

type SearchHit = {
  id: string;
  title: string;
  year: number;
  thumbnail: string;
  score: number;
};

function NavSearchForm({
  compact,
  onSubmitted,
}: {
  compact?: boolean;
  onSubmitted?: () => void;
}) {
  const t = useTranslations('nav');
  const router = useRouter();
  const locale = useLocale();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setHits([]);
      setBusy(false);
      return;
    }
    setBusy(true);
    const id = window.setTimeout(() => {
      void (async () => {
        try {
          const res = await fetch(
            `/api/films/search?q=${encodeURIComponent(q)}&locale=${encodeURIComponent(locale)}`,
          );
          const j = (await res.json()) as { results?: SearchHit[] };
          setHits(Array.isArray(j.results) ? j.results : []);
        } catch {
          setHits([]);
        } finally {
          setBusy(false);
        }
      })();
    }, 280);
    return () => window.clearTimeout(id);
  }, [searchQuery, locale]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setFocused(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    const path = q ? `/browse?q=${encodeURIComponent(q)}` : '/browse';
    router.push(path);
    setSearchQuery('');
    setHits([]);
    setFocused(false);
    onSubmitted?.();
  };

  const inputClass =
    'min-w-0 flex-1 border-0 bg-transparent text-sm leading-relaxed text-white outline-none ring-0 ' +
    'placeholder:text-white/35 placeholder:tracking-wide focus:ring-0 ' +
    'py-2.5 pl-3 pr-3';

  const dropdownOpen = focused && searchQuery.trim().length >= 2;

  const dropdownPanel = (
    <AnimatePresence>
      {dropdownOpen ? (
        <m.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className={
            'absolute left-0 right-0 z-[70] mt-2 max-h-[min(70vh,22rem)] overflow-y-auto rounded-xl border border-white/12 ' +
            'bg-brand-black/95 py-2 shadow-2xl shadow-black/60 backdrop-blur-xl'
          }
          role="listbox"
          aria-label={t('searchAria')}
        >
          {busy ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-white/60">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              <span>{t('searchLoading')}</span>
            </div>
          ) : hits.length === 0 ? (
            <p className="px-4 py-4 text-sm text-white/55">{t('searchNoHits')}</p>
          ) : (
            <ul className="py-1">
              {hits.map((h) => (
                <li key={h.id} role="option">
                  <Link
                    href={`/film/${h.id}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSearchQuery('');
                      setHits([]);
                      setFocused(false);
                      onSubmitted?.();
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/10"
                  >
                    <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded">
                      <Image
                        src={h.thumbnail}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                        unoptimized={shouldUnoptimizeRemoteImage(h.thumbnail)}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-white">{h.title}</span>
                      <span className="text-xs text-white/45">{h.year}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </m.div>
      ) : null}
    </AnimatePresence>
  );

  if (compact) {
    return (
      <div ref={wrapRef} className="relative w-full">
        <form
          onSubmit={submitSearch}
          className={
            'flex h-11 w-full items-stretch overflow-hidden rounded-full border border-white/12 ' +
            'bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md ' +
            'transition-[border-color,box-shadow] duration-200 hover:border-white/18 ' +
            'focus-within:border-brand-blue/40 focus-within:shadow-[0_0_0_1px_rgba(0,114,206,0.28),0_8px_32px_-12px_rgba(0,114,206,0.2)]'
          }
          role="search"
          aria-label={t('searchAria')}
        >
          <div
            className="flex w-11 shrink-0 items-center justify-center text-white/45"
            aria-hidden
          >
            <Search size={18} strokeWidth={2.25} />
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-1 pr-1">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setFocused(false);
              }}
              placeholder={t('searchPlaceholder')}
              className={inputClass}
              autoComplete="off"
              enterKeyHint="search"
            />
            <button
              type="submit"
              className="mr-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white shadow-md shadow-black/30 ring-1 ring-white/10 transition hover:bg-[#008df5] active:scale-[0.96]"
              aria-label={t('searchSubmit')}
            >
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
            </button>
          </div>
        </form>
        {dropdownPanel}
      </div>
    );
  }

  const widthShell =
    'relative w-[min(72vw,280px)] max-w-[min(92vw,20rem)] md:w-10 md:group-hover/navsearch:w-72 md:group-focus-within/navsearch:w-72 ' +
    'transition-[width] duration-300 ease-out';

  const formInner =
    'relative flex h-10 w-full items-center overflow-hidden rounded-full border border-white/12 ' +
    'bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md ' +
    'hover:border-white/18 focus-within:border-brand-blue/40 ' +
    'focus-within:shadow-[0_0_0_1px_rgba(0,114,206,0.28),0_8px_32px_-12px_rgba(0,114,206,0.22)]';

  const rowClass =
    'relative z-[1] flex min-w-0 flex-1 items-center gap-1 pr-1 pl-0.5 ' +
    'opacity-100 max-md:opacity-100 md:opacity-0 md:transition-opacity ' +
    'md:group-hover/navsearch:opacity-100 md:group-focus-within/navsearch:opacity-100';

  const peekSearchClass =
    'pointer-events-none absolute inset-0 z-0 hidden items-center justify-center text-white/50 transition-opacity duration-200 ' +
    'md:flex md:group-hover/navsearch:opacity-0 ' +
    'md:group-focus-within/navsearch:opacity-0';

  return (
    <div ref={wrapRef} className={widthShell}>
      <form
        onSubmit={submitSearch}
        className={formInner}
        role="search"
        aria-label={t('searchAria')}
      >
        <div className="flex w-10 shrink-0 items-center justify-center text-white/45 max-md:flex md:hidden">
          <Search size={17} strokeWidth={2.25} aria-hidden />
        </div>

        <div className={peekSearchClass} aria-hidden>
          <Search size={17} strokeWidth={2.25} />
        </div>

        <div className={rowClass}>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setFocused(false);
            }}
            placeholder={t('searchPlaceholder')}
            className={`${inputClass} md:min-w-[8.5rem]`}
            autoComplete="off"
            enterKeyHint="search"
          />
          <button
            type="submit"
            className="mr-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white shadow-md shadow-black/30 ring-1 ring-white/10 transition hover:bg-[#008df5] active:scale-[0.96] md:h-8 md:w-8"
            aria-label={t('searchSubmit')}
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
          </button>
        </div>
      </form>
      {dropdownPanel}
    </div>
  );
}

export default function Navbar() {
  const t = useTranslations('nav');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [menuPortalReady, setMenuPortalReady] = useState(false);

  useEffect(() => {
    setMenuPortalReady(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const read = () => {
      const t = document.documentElement.dataset.theme;
      setTheme(t === 'light' ? 'light' : 'dark');
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const navShell =
    theme === 'light'
      ? isScrolled
        ? 'bg-white/80 backdrop-blur-xl border-b border-slate-900/10 py-3 md:py-4'
        : 'bg-transparent py-3 md:py-6'
      : isScrolled
        ? 'bg-brand-black/80 backdrop-blur-xl border-b border-white/5 py-3 md:py-4'
        : 'bg-transparent py-3 md:py-6';

  const linkClass =
    theme === 'light'
      ? 'nav-link-underline py-1 text-slate-900 hover:text-brand-blue transition-colors'
      : 'nav-link-underline py-1 text-white hover:text-brand-blue transition-colors';

  const iconBtn =
    theme === 'light'
      ? 'rounded-full p-2 text-slate-900 hover:text-brand-blue transition-colors'
      : 'rounded-full p-2 text-white hover:text-brand-blue transition-colors';

  const mobilePanel =
    theme === 'light'
      ? 'fixed inset-0 z-[100] flex flex-col gap-8 p-8 pt-[calc(2rem+env(safe-area-inset-top,0px))] text-slate-900'
      : 'fixed inset-0 z-[100] flex flex-col gap-8 p-8 pt-[calc(2rem+env(safe-area-inset-top,0px))] text-white';

  const mobileLinks =
    theme === 'light'
      ? 'flex flex-col gap-6 text-2xl font-medium text-slate-900'
      : 'flex flex-col gap-6 text-2xl font-medium text-white';

  const mobileMenuPortal =
    menuPortalReady &&
    createPortal(
      <AnimatePresence>
        {isMobileMenuOpen ? (
          <m.div
            key="mobile-nav-panel"
            data-mobile-menu-panel
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={mobilePanel}
          >
            <div className="flex justify-between items-center gap-4">
              <Logo size="sm" />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <LocaleSwitcher />
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label={t('closeMenuAria')}
                  className={iconBtn}
                >
                  <X size={32} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="border-b border-white/10 pb-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-blue">
                {t('searchAria')}
              </p>
              <NavSearchForm
                compact
                onSubmitted={() => setIsMobileMenuOpen(false)}
              />
            </div>

            <div className={mobileLinks}>
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
                {t('home')}
              </Link>
              <Link href="/browse" onClick={() => setIsMobileMenuOpen(false)}>
                {t('content')}
              </Link>
              <Link href="/editorial" onClick={() => setIsMobileMenuOpen(false)}>
                {t('press')}
              </Link>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>,
      document.body,
    );

  return (
    <>
      <nav
        data-role="navbar"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out max-md:pt-[env(safe-area-inset-top,0px)] ${navShell}`}
      >
        <div className={`${PAGE_SHELL}`}>
          {/* Móvil: solo logo + burger. El resto va dentro del panel. */}
          <div className="flex items-center justify-between gap-3 md:hidden">
            <Logo size="sm" priority className="min-w-0 hover:opacity-90 transition-opacity" />
            <m.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              aria-label={t('menuAria')}
              className={iconBtn}
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} strokeWidth={2} />
            </m.button>
          </div>

          <div className="hidden items-center justify-between gap-3 md:flex">
            <div className="flex min-w-0 flex-1 items-center gap-4 lg:gap-12">
              <Logo size="md" priority className="hover:opacity-90 transition-opacity" />

              <div className="hidden min-w-0 items-center gap-8 text-sm font-medium md:flex">
                <Link href="/" className={linkClass}>
                  {t('home')}
                </Link>
                <Link href="/browse" className={linkClass}>
                  {t('content')}
                </Link>
                <Link href="/editorial" className={linkClass}>
                  {t('press')}
                </Link>
              </div>
            </div>

            <div className="flex min-w-0 shrink-0 items-center justify-end gap-2 sm:gap-3">
              <LocaleSwitcher />
              <ThemeToggle />

              <div className="group/navsearch isolate">
                <NavSearchForm />
              </div>
            </div>
          </div>
        </div>
      </nav>
      {mobileMenuPortal}
    </>
  );
}
