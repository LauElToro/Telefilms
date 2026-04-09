import React from 'react';
import Image from 'next/image';
import { Play, Plus, Star } from 'lucide-react';
import { motion } from 'motion/react';
import type { Film } from '@/types';

interface FilmCardProps {
  film: Film;
}

export function FilmCard({ film }: FilmCardProps) {
  return (
    <motion.div 
      whileHover={{ scale: 1.05, y: -10 }}
      className="relative shrink-0 w-48 md:w-64 aspect-[2/3] rounded-lg overflow-hidden group cursor-pointer"
    >
      <Image
        src={film.thumbnail}
        alt={film.title}
        fill
        sizes="(max-width: 768px) 192px, 256px"
        className="object-cover transition-transform duration-700 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-brand-black via-brand-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-brand-blue rounded">{film.rating}</span>
          <div className="flex items-center gap-1 text-[10px] text-brand-silver">
            <Star size={10} fill="currentColor" className="text-yellow-500" />
            <span>4.8</span>
          </div>
        </div>
        <h3 className="text-sm md:text-base font-bold mb-1 line-clamp-1">{film.title}</h3>
        <p className="text-[10px] text-brand-silver mb-3">{film.year} • {film.genres[0]}</p>
        
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 bg-white text-brand-black rounded-full flex items-center justify-center hover:bg-brand-blue hover:text-white transition-colors">
            <Play size={14} fill="currentColor" />
          </button>
          <button className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/40 transition-colors">
            <Plus size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

interface FilmRowProps {
  title: string;
  films: Film[];
}

export function FilmRow({ title, films }: FilmRowProps) {
  return (
    <section className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-6 mb-6 flex items-center justify-between">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h2>
        <a href="#" className="text-xs font-bold uppercase tracking-widest text-brand-silver hover:text-brand-blue transition-colors">View All</a>
      </div>
      
      <div
        className="flex gap-4 md:gap-6 overflow-x-auto pb-8 scrollbar-hide"
        style={{
          paddingLeft: 'max(1.5rem, calc((100% - 80rem) / 2 + 1.5rem))',
          paddingRight: 'max(1.5rem, calc((100% - 80rem) / 2 + 1.5rem))',
        }}
      >
        {films.map((film) => (
          <FilmCard key={film.id} film={film} />
        ))}
      </div>
    </section>
  );
}
