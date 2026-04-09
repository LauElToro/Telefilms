import React from 'react';
import Image from 'next/image';
import { Play, Info, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import type { Film } from '@/types';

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
          alt={film.title}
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
      <div className="relative h-full max-w-7xl mx-auto px-6 flex flex-col justify-end pb-24 md:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="px-2 py-0.5 bg-white/10 backdrop-blur-md border border-white/20 rounded text-[10px] font-bold tracking-widest uppercase">Featured Film</span>
            <span className="text-brand-silver text-sm font-medium">{film.year} • {film.duration}</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-tight">
            {film.title}
          </h1>
          
          <p className="text-lg md:text-xl text-brand-silver mb-8 leading-relaxed line-clamp-3">
            {film.description}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button className="px-8 py-4 bg-white text-brand-black rounded-full font-bold flex items-center gap-2 hover:bg-brand-blue hover:text-white transition-all duration-300 group">
              <Play size={20} fill="currentColor" />
              <span>Watch Now</span>
            </button>
            <button className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-bold flex items-center gap-2 hover:bg-white/20 transition-all duration-300">
              <Plus size={20} />
              <span>Add to List</span>
            </button>
            <button className="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-300">
              <Info size={24} />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-brand-silver font-medium">Scroll</span>
        <div className="w-[1px] h-12 bg-linear-to-b from-brand-blue to-transparent" />
      </motion.div>
    </section>
  );
}
