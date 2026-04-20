'use client';

import React, { useState, useEffect } from 'react';
import { Search, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';
import Logo from '@/components/Logo';
import { Link } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';
import LocaleSwitcher from '@/components/LocaleSwitcher';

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
      <div className={`${PAGE_SHELL} flex items-center justify-between gap-4`}>
        <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-12">
          <Logo size="md" priority className="hover:opacity-90 transition-opacity" />

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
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

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 sm:gap-3">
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
