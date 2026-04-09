import React, { useState, useEffect } from 'react';
import { Search, User, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';

export default function Navbar() {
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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'bg-brand-black/80 backdrop-blur-xl py-4 border-b border-white/5' : 'bg-transparent py-6'
      }`}
    >
      <div className={`${PAGE_SHELL} flex items-center justify-between`}>
        <div className="flex items-center gap-8 lg:gap-12">
          <Logo size="md" priority className="hover:opacity-90 transition-opacity" />
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white">
            <a href="/browse" className="nav-link-underline py-1 hover:text-brand-blue transition-colors">
              Browse
            </a>
            <a href="/collections" className="nav-link-underline py-1 hover:text-brand-blue transition-colors">
              Collections
            </a>
            <a href="/editorial" className="nav-link-underline py-1 hover:text-brand-blue transition-colors">
              Editorial
            </a>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="rounded-full p-2 text-white hover:text-brand-blue transition-colors"
          >
            <Search size={20} strokeWidth={2} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="hidden md:block rounded-full p-2 text-white hover:text-brand-blue transition-colors"
          >
            <User size={20} strokeWidth={2} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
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
            <div className="flex justify-between items-center">
              <Logo size="sm" />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-full p-2 text-white hover:text-brand-blue transition-colors"
              >
                <X size={32} strokeWidth={2} />
              </button>
            </div>
            <div className="flex flex-col gap-6 text-2xl font-medium text-white">
              <a href="/browse" onClick={() => setIsMobileMenuOpen(false)}>Browse</a>
              <a href="/collections" onClick={() => setIsMobileMenuOpen(false)}>Collections</a>
              <a href="/editorial" onClick={() => setIsMobileMenuOpen(false)}>Editorial</a>
              <a href="/profile" onClick={() => setIsMobileMenuOpen(false)}>My Profile</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
