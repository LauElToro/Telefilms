'use client';

import React from 'react';
import Image from 'next/image';
import { Play, Info, Plus, ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';

interface HeroProps {
  film: Film;
}

export default function Hero({ film }: HeroProps) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();

  const scrollPastHero = () => {
    const target = Math.min(
      window.innerHeight * 0.88,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={film.backdrop}
          alt={t('backdropAlt', { title: film.title, year: film.year })}
          fill
          priority
          sizes="100vw"
          className="object-cover scale-105 animate-pulse-slow"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-linear-to-t from-brand-black via-brand-black/40 to-transparent" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,5,5,0.55) 0%, rgba(5,5,5,0.2) 32%, transparent 58%)',
          }}
        />
      </div>

      <div
        className={`relative h-full ${PAGE_SHELL} flex flex-col justify-end pb-24 md:pb-32`}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl"
        >
          <h1 className="sr-only">{t('h1Sr')}</h1>
          <div className="flex items-center gap-3 mb-4">
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="px-2 py-0.5 bg-white/10 backdrop-blur-md border border-white/20 rounded text-[10px] font-bold tracking-widest uppercase"
            >
              {t('featuredBadge')}
            </motion.span>
            <span className="text-white/90 text-sm font-medium">
              {film.year} • {film.duration}
            </span>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-tight"
          >
            {film.title}
          </motion.h2>

          <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed line-clamp-3">
            {film.description}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.5 }}
            className="flex flex-wrap items-center gap-4"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 bg-white text-brand-black rounded-full font-bold flex items-center gap-2 shadow-lg shadow-black/30 hover:bg-brand-blue hover:text-white transition-colors duration-300 group"
            >
              <Play
                size={20}
                fill="currentColor"
                className="transition-transform group-hover:scale-110"
              />
              <span>{t('watchNow')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2, backgroundColor: 'rgba(255,255,255,0.18)' }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-bold flex items-center gap-2 transition-colors duration-300"
            >
              <Plus size={20} />
              <span>{t('addToList')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.08, rotate: 8 }}
              whileTap={{ scale: 0.95 }}
              aria-label={t('infoAria')}
              className="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors duration-300"
            >
              <Info size={24} />
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 1.2,
          duration: 0.85,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
      >
        <button
          type="button"
          onClick={scrollPastHero}
          aria-label={t('scroll')}
          className="group flex flex-col items-center gap-1 rounded-full p-2 text-white/75 outline-none transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-blue/60 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black"
        >
          {reduceMotion ? (
            <span aria-hidden className="inline-flex">
              <ChevronDown
                size={30}
                strokeWidth={1.35}
                className="drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
              />
            </span>
          ) : (
            <motion.span
              aria-hidden
              animate={{ y: [0, 9, 0], opacity: [0.65, 1, 0.65] }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: [0.45, 0, 0.55, 1],
              }}
              className="inline-flex will-change-transform"
            >
              <ChevronDown
                size={30}
                strokeWidth={1.35}
                className="drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out group-hover:translate-y-0.5"
              />
            </motion.span>
          )}
        </button>
      </motion.div>
    </section>
  );
}
