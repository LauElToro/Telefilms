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

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
        isScrolled
          ? 'bg-brand-black/80 backdrop-blur-xl py-4 border-b border-white/5'
          : 'bg-transparent py-6'
      }`}
    >
      <div className={`${PAGE_SHELL} flex items-center justify-between gap-4`}>
        <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-12">
          <Logo size="md" priority className="hover:opacity-90 transition-opacity" />

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white">
            <Link
              href="/browse"
              className="nav-link-underline py-1 hover:text-brand-blue transition-colors"
            >
              {t('browse')}
            </Link>
            <Link
              href="/collections"
              className="nav-link-underline py-1 hover:text-brand-blue transition-colors"
            >
              {t('collections')}
            </Link>
            <Link
              href="/editorial"
              className="nav-link-underline py-1 hover:text-brand-blue transition-colors"
            >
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
            className="rounded-full p-2 text-white hover:text-brand-blue transition-colors"
          >
            <Search size={20} strokeWidth={2} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            aria-label={t('accountAria')}
            className="hidden md:block rounded-full p-2 text-white hover:text-brand-blue transition-colors"
          >
            <User size={20} strokeWidth={2} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label={t('menuAria')}
            className="md:hidden rounded-full p-2 text-white hover:text-brand-blue transition-colors"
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
            className="fixed inset-0 z-50 bg-brand-black p-8 flex flex-col gap-8 text-white"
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
                  className="rounded-full p-2 text-white hover:text-brand-blue transition-colors"
                >
                  <X size={32} strokeWidth={2} />
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-6 text-2xl font-medium text-white">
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
