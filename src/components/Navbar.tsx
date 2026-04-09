import React, { useState, useEffect } from 'react';
import { Search, User, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <a href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-brand-blue rounded-sm rotate-12 group-hover:rotate-0 transition-transform duration-300 flex items-center justify-center font-bold text-white italic">T</div>
            <span className="text-2xl font-bold tracking-tighter text-white">Telefilms</span>
          </a>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-brand-silver">
            <a href="/browse" className="hover:text-white transition-colors">Browse</a>
            <a href="/collections" className="hover:text-white transition-colors">Collections</a>
            <a href="/editorial" className="hover:text-white transition-colors">Editorial</a>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button className="text-brand-silver hover:text-white transition-colors">
            <Search size={20} />
          </button>
          <button className="hidden md:block text-brand-silver hover:text-white transition-colors">
            <User size={20} />
          </button>
          <button 
            className="md:hidden text-brand-silver hover:text-white transition-colors"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 bg-brand-black p-8 flex flex-col gap-8"
          >
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold tracking-tighter">Telefilms</span>
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X size={32} />
              </button>
            </div>
            <div className="flex flex-col gap-6 text-2xl font-medium">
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
