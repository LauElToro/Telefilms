'use client';

import React, { useState, useEffect } from 'react';
import { Search, User, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';
import Logo from '@/components/Logo';
import { Link } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import UiVersionSwitcher from '@/components/UiVersionSwitcher';
import { useUiVersion } from '@/components/UiVersionProvider';

export default function Navbar() {
  const t = useTranslations('nav');
  const { version } = useUiVersion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isV2 = version === 'v2';
  const isV3 = version === 'v3';

  const navShell =
    isV3
      ? isScrolled
        ? 'bg-stone-50/95 backdrop-blur-xl py-3 border-b border-stone-200 shadow-sm'
        : 'bg-stone-100/90 backdrop-blur-md py-5 border-b border-transparent'
      : isV2
        ? 'bg-[#0096ff]/72 backdrop-blur-xl py-3.5 border-b border-white/15 shadow-[0_12px_48px_-20px_rgba(4,24,48,0.35)]'
        : isScrolled
          ? 'bg-brand-black/80 backdrop-blur-xl py-4 border-b border-white/5'
          : 'bg-transparent py-6';

  const linkClass = isV3
    ? 'relative py-1 text-stone-800 hover:text-amber-900 transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-amber-700 after:transition-all hover:after:w-full'
    : isV2
      ? 'nav-link-underline py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90 hover:text-cyan-50 transition-colors'
      : 'nav-link-underline py-1 text-white hover:text-brand-blue transition-colors';

  const iconBtn = isV3
    ? 'rounded-full p-2 text-stone-700 hover:text-amber-800 transition-colors'
    : isV2
      ? 'rounded-full p-2 text-white/90 transition-colors hover:bg-white/10 hover:text-white'
      : 'rounded-full p-2 text-white hover:text-brand-blue transition-colors';

  const mobilePanel = isV3
    ? 'fixed inset-0 z-50 bg-stone-50 p-8 flex flex-col gap-8 text-stone-900 border-l-4 border-amber-700'
    : isV2
      ? 'fixed inset-0 z-50 flex flex-col gap-8 border-l border-white/15 bg-[#0070b8]/92 p-8 text-white backdrop-blur-2xl'
      : 'fixed inset-0 z-50 bg-brand-black p-8 flex flex-col gap-8 text-white';

  const mobileLinks = isV3
    ? 'flex flex-col gap-6 text-2xl font-serif font-semibold text-stone-900'
    : isV2
      ? 'flex flex-col gap-6 text-2xl font-semibold tracking-tight text-white'
      : 'flex flex-col gap-6 text-2xl font-medium text-white';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${navShell}`}>
      <div className={`${PAGE_SHELL} flex items-center justify-between gap-4`}>
        <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-12">
          <Logo size="md" priority className="hover:opacity-90 transition-opacity" />

          <div className={`hidden md:flex items-center gap-8 text-sm font-medium ${isV3 ? '' : ''}`}>
            <Link href="/browse" className={linkClass}>
              {t('browse')}
            </Link>
            <Link href="/collections" className={linkClass}>
              {t('collections')}
            </Link>
            <Link href="/editorial" className={linkClass}>
              {t('editorial')}
            </Link>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 sm:gap-3">
          <UiVersionSwitcher />
          <LocaleSwitcher />
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            aria-label={t('searchAria')}
            className={iconBtn}
          >
            <Search size={20} strokeWidth={2} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            aria-label={t('accountAria')}
            className={`hidden md:block ${iconBtn}`}
          >
            <User size={20} strokeWidth={2} />
          </motion.button>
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
                <UiVersionSwitcher />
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
            <div className={mobileLinks}>
              <Link href="/browse" onClick={() => setIsMobileMenuOpen(false)}>
                {t('browse')}
              </Link>
              <Link href="/collections" onClick={() => setIsMobileMenuOpen(false)}>
                {t('collections')}
              </Link>
              <Link href="/editorial" onClick={() => setIsMobileMenuOpen(false)}>
                {t('editorial')}
              </Link>
              <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                {t('profile')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
