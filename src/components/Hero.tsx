import React from 'react';
import Image from 'next/image';
import { Play, Info, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';

interface HeroProps {
  film: Film;
}

export default function Hero({ film }: HeroProps) {
  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Background with Gradient Overlay */}
      <div className="absolute inset-0">
        <Image
          src={film.backdrop}
          alt={`Imagen de fondo de la película ${film.title} (${film.year}), destacada en Telefilms — streaming de cine`}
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

      {/* Content */}
      <div
        className={`relative h-full ${PAGE_SHELL} flex flex-col justify-end pb-24 md:pb-32`}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl"
        >
          <h1 className="sr-only">
            Telefilms: plataforma de streaming de cine con películas en tendencia,
            estrenos, colecciones curadas y editorial.
          </h1>
          <div className="flex items-center gap-3 mb-4">
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="px-2 py-0.5 bg-white/10 backdrop-blur-md border border-white/20 rounded text-[10px] font-bold tracking-widest uppercase"
            >
              Featured Film
            </motion.span>
            <span className="text-white/90 text-sm font-medium">{film.year} • {film.duration}</span>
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
              <Play size={20} fill="currentColor" className="transition-transform group-hover:scale-110" />
              <span>Watch Now</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2, backgroundColor: 'rgba(255,255,255,0.18)' }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-bold flex items-center gap-2 transition-colors duration-300"
            >
              <Plus size={20} />
              <span>Add to List</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.08, rotate: 8 }}
              whileTap={{ scale: 0.95 }}
              className="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors duration-300"
            >
              <Info size={24} />
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-white font-medium">
          Scroll
        </span>
        <motion.div
          animate={{ scaleY: [1, 0.55, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-px h-12 bg-linear-to-b from-brand-blue to-transparent origin-top"
        />
      </motion.div>
    </section>
  );
}
