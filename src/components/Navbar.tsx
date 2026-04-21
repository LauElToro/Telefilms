'use client';

import React, { useState, useEffect } from 'react';
import { Search, Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';
import Logo from '@/components/Logo';
import { Link, useRouter } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';
import LocaleSwitcher from '@/components/LocaleSwitcher';

function NavSearchForm({
  compact,
  onSubmitted,
}: {
  compact?: boolean;
  onSubmitted?: () => void;
}) {
  const t = useTranslations('nav');
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    const path = q ? `/browse?q=${encodeURIComponent(q)}` : '/browse';
    router.push(path);
    setSearchQuery('');
    onSubmitted?.();
  };

  if (compact) {
    return (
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
          className="flex w-10 shrink-0 items-center justify-center text-white/45"
          aria-hidden
        >
          <Search size={18} strokeWidth={2.25} />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-1 py-0.5 pr-0.5">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            title={t('searchHint')}
            className="min-w-0 flex-1 border-0 bg-transparent py-2 pl-0.5 pr-1 text-sm text-white outline-none ring-0 placeholder:text-white/38 focus:ring-0"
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
    );
  }

  /** Barra nav: una sola pastilla; en md+ colapsada solo lupa centrada, hover/focus expande a input+flecha. */
  const formShell =
    'relative flex h-10 max-w-[min(92vw,20rem)] items-center overflow-hidden rounded-full border border-white/12 ' +
    'bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md ' +
    'transition-[width,border-color,box-shadow] duration-300 ease-out ' +
    'w-[min(72vw,280px)] md:w-10 md:group-hover/navsearch:w-72 md:group-focus-within/navsearch:w-72 ' +
    'hover:border-white/18 focus-within:border-brand-blue/40 ' +
    'focus-within:shadow-[0_0_0_1px_rgba(0,114,206,0.28),0_8px_32px_-12px_rgba(0,114,206,0.22)]';

  const rowClass =
    'relative z-[1] flex min-w-0 flex-1 items-center gap-1 py-0.5 pr-0.5 pl-1 max-md:pl-0.5 ' +
    'opacity-100 max-md:opacity-100 md:opacity-0 md:transition-opacity ' +
    'md:group-hover/navsearch:opacity-100 md:group-focus-within/navsearch:opacity-100';

  const peekSearchClass =
    'pointer-events-none absolute inset-0 z-0 hidden items-center justify-center text-white/50 transition-opacity duration-200 ' +
    'md:flex md:group-hover/navsearch:opacity-0 ' +
    'md:group-focus-within/navsearch:opacity-0';

  return (
    <form
      onSubmit={submitSearch}
      className={formShell}
      role="search"
      aria-label={t('searchAria')}
      title={t('searchHint')}
    >
      <div className="flex w-9 shrink-0 items-center justify-center text-white/45 max-md:flex md:hidden">
        <Search size={17} strokeWidth={2.25} aria-hidden />
      </div>

      <div className={peekSearchClass} aria-hidden>
        <Search size={17} strokeWidth={2.25} />
      </div>

      <div className={rowClass}>
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          title={t('searchHint')}
          className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm text-white outline-none ring-0 placeholder:text-white/38 focus:ring-0 md:min-w-[8.5rem]"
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
  );
}

export default function Navbar() {
  const t = useTranslations('nav');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navShell = isScrolled
    ? 'bg-brand-black/80 backdrop-blur-xl py-4 border-b border-white/5'
    : 'bg-transparent py-6';

  const linkClass =
    'nav-link-underline py-1 text-white hover:text-brand-blue transition-colors';

  const iconBtn =
    'rounded-full p-2 text-white hover:text-brand-blue transition-colors';

  const mobilePanel =
    'fixed inset-0 z-50 bg-brand-black p-8 flex flex-col gap-8 text-white';

  const mobileLinks = 'flex flex-col gap-6 text-2xl font-medium text-white';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${navShell}`}>
      <div className={`${PAGE_SHELL} flex items-center justify-between gap-3`}>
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
            <Link href="/contact" className={linkClass}>
              {t('contact')}
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 shrink-0 flex-wrap items-center justify-end gap-2 sm:gap-3">
          <LocaleSwitcher />

          <div className="group/navsearch isolate">
            <NavSearchForm />
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label={t('menuAria')}
            className={`md:hidden ${iconBtn}`}
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} strokeWidth={2} />
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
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
              <p className="mt-2 text-xs leading-relaxed text-white/45">{t('searchHint')}</p>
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
              <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                {t('contact')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
