'use client';

import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
} from 'react';
import Image from 'next/image';
import { Play, Plus, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion, type UiVersion } from '@/components/UiVersionProvider';

export type FilmRowKey =
  | 'trending'
  | 'newReleases'
  | 'awardWinning'
  | 'becauseYouWatched';

interface FilmCardProps {
  film: Film;
  index: number;
  uiVersion: UiVersion;
}

export function FilmCard({ film, index, uiVersion }: FilmCardProps) {
  const t = useTranslations('film');
  const genresShort = film.genres.slice(0, 2).join(
    film.genres.length > 1 ? ' · ' : '',
  );

  const cardShell =
    uiVersion === 'v3'
      ? 'relative shrink-0 w-48 md:w-64 aspect-[2/3] rounded-lg overflow-hidden group cursor-pointer ring-1 ring-stone-200 bg-white shadow-md shadow-stone-900/10 transition-all duration-300 hover:shadow-xl hover:ring-amber-700/30 hover:-translate-y-1'
      : uiVersion === 'v2'
        ? 'group relative shrink-0 w-48 md:w-64 aspect-[2/3] cursor-pointer overflow-hidden rounded-2xl shadow-[0_18px_44px_-18px_rgba(0,35,70,0.42)] ring-1 ring-white/20 transition-all duration-300 hover:ring-white/40 hover:shadow-[0_26px_52px_-14px_rgba(0,28,58,0.48)]'
        : 'relative shrink-0 w-48 md:w-64 aspect-[2/3] rounded-xl overflow-hidden group cursor-pointer ring-1 ring-white/10 shadow-xl shadow-black/50 transition-shadow duration-500 hover:ring-brand-blue/40 hover:shadow-brand-card-hover';

  const overlay =
    uiVersion === 'v3'
      ? 'absolute inset-0 bg-linear-to-t from-stone-900/90 via-stone-900/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4'
      : uiVersion === 'v2'
        ? 'absolute inset-0 bg-linear-to-t from-[#040b14]/92 via-[#040b14]/28 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4'
        : 'absolute inset-0 bg-linear-to-t from-brand-black via-brand-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4';

  const badgeClass =
    uiVersion === 'v3'
      ? 'text-[10px] font-bold px-1.5 py-0.5 bg-amber-700 text-white rounded-sm'
      : uiVersion === 'v2'
        ? 'rounded-full border border-white/12 bg-[#040b14]/88 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-100'
        : 'text-[10px] font-bold px-1.5 py-0.5 bg-brand-blue rounded';

  const metaMuted =
    uiVersion === 'v3' ? 'text-white/90' : 'text-white/85';

  const titleClass =
    uiVersion === 'v3'
      ? 'text-sm md:text-base font-bold mb-1 line-clamp-1 text-white'
      : 'text-sm md:text-base font-bold mb-1 line-clamp-1 text-white';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-32px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{
        scale: uiVersion === 'v3' || uiVersion === 'v2' ? 1.02 : 1.045,
        y: uiVersion === 'v3' || uiVersion === 'v2' ? -4 : -6,
      }}
      className={cardShell}
    >
      <Image
        src={film.thumbnail}
        alt={t('posterAlt', {
          title: film.title,
          year: film.year,
          genres: genresShort,
        })}
        fill
        sizes="(max-width: 768px) 192px, 256px"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        referrerPolicy="no-referrer"
      />

      <div className={overlay}>
        <div className="flex items-center gap-2 mb-2">
          <span className={badgeClass}>{film.rating}</span>
          <div className="flex items-center gap-1 text-[10px] text-white/90">
            <Star size={10} fill="currentColor" className="text-yellow-400" />
            <span>4.8</span>
          </div>
        </div>
        <h3 className={titleClass}>{film.title}</h3>
        <p className={`text-[10px] ${metaMuted} mb-3`}>
          {film.year} • {film.genres[0]}
        </p>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className={
              uiVersion === 'v3'
                ? 'w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center hover:bg-amber-700 transition-colors duration-200'
                : uiVersion === 'v2'
                  ? 'w-8 h-8 bg-[#040b14] text-[#0096ff] rounded-full flex items-center justify-center hover:bg-white hover:text-[#040b14] transition-colors duration-200'
                  : 'w-8 h-8 bg-white text-brand-black rounded-full flex items-center justify-center hover:bg-brand-blue hover:text-white transition-colors duration-200'
            }
          >
            <Play size={14} fill="currentColor" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/40 transition-colors duration-200"
          >
            <Plus size={14} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

interface FilmRowProps {
  rowKey: FilmRowKey;
  films: Film[];
  /** Título de obra del catálogo; no se traduce (ej. nombre de película). */
  catalogTitle?: string;
}

function useCarouselMetrics(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  filmCount: number,
) {
  const [step, setStep] = useState(208);
  const [maxIndex, setMaxIndex] = useState(0);
  const [contentFits, setContentFits] = useState(false);

  const measure = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const md = window.matchMedia('(min-width: 768px)').matches;
    const cardW = md ? 256 : 192;
    const gap = md ? 24 : 16;
    const s = cardW + gap;
    const vw = vp.clientWidth;
    const visible = Math.max(1, Math.floor((vw + gap) / s));
    const max = Math.max(0, filmCount - visible);
    const totalWidth =
      filmCount * cardW + Math.max(0, filmCount - 1) * gap;
    setContentFits(totalWidth <= vw + 0.5);
    setStep(s);
    setMaxIndex(max);
  }, [filmCount]);

  useLayoutEffect(() => {
    measure();
    const vp = viewportRef.current;
    const ro = new ResizeObserver(() => measure());
    if (vp) ro.observe(vp);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  return { step, maxIndex, contentFits };
}

export function FilmRow({ rowKey, films, catalogTitle }: FilmRowProps) {
  const tRows = useTranslations('rows');
  const tRow = useTranslations('filmRow');
  const { version: uiVersion } = useUiVersion();
  const title =
    rowKey === 'becauseYouWatched' && catalogTitle
      ? tRows('becauseYouWatched', { title: catalogTitle })
      : tRows(rowKey);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { step, maxIndex, contentFits } = useCarouselMetrics(
    viewportRef,
    films.length,
  );

  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (paused || maxIndex <= 0) return;
    const t = window.setInterval(() => {
      setIndex((i) => (i >= maxIndex ? 0 : i + 1));
    }, 5000);
    return () => window.clearInterval(t);
  }, [paused, maxIndex]);

  const goPrev = () =>
    setIndex((i) => (i <= 0 ? maxIndex : i - 1));
  const goNext = () =>
    setIndex((i) => (i >= maxIndex ? 0 : i + 1));

  const headingClass =
    uiVersion === 'v3'
      ? 'text-xl md:text-2xl font-serif font-bold tracking-tight text-stone-900'
      : uiVersion === 'v2'
        ? 'text-xl font-semibold tracking-tight text-white drop-shadow-sm md:text-2xl'
        : 'text-xl md:text-2xl font-bold tracking-tight text-white';

  const viewAllClass =
    uiVersion === 'v3'
      ? 'text-xs font-bold uppercase tracking-widest text-amber-800 hover:text-amber-950 transition-colors shrink-0'
      : uiVersion === 'v2'
        ? 'shrink-0 text-xs font-semibold uppercase tracking-wider text-cyan-100/90 transition-colors hover:text-white'
        : 'text-xs font-bold uppercase tracking-widest text-white hover:text-brand-blue transition-colors shrink-0';

  const arrowBtnClassLeft =
    uiVersion === 'v3'
      ? 'absolute left-0 sm:left-1 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 shadow-md transition-colors hover:bg-stone-100 md:h-12 md:w-12'
      : uiVersion === 'v2'
        ? 'absolute left-0 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/12 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/22 sm:left-1 md:h-12 md:w-12'
        : 'absolute left-0 sm:left-1 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-brand-black/80 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/15 md:h-12 md:w-12';

  const arrowBtnClassRight =
    uiVersion === 'v3'
      ? 'absolute right-0 sm:right-1 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 shadow-md transition-colors hover:bg-stone-100 md:h-12 md:w-12'
      : uiVersion === 'v2'
        ? 'absolute right-0 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/12 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/22 sm:right-1 md:h-12 md:w-12'
        : 'absolute right-0 sm:right-1 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-brand-black/80 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/15 md:h-12 md:w-12';

  const arrowIconClass =
    uiVersion === 'v3' ? 'h-6 w-6 shrink-0 text-stone-800' : 'h-6 w-6 shrink-0 text-white';

  return (
    <section
      className={
        uiVersion === 'v3'
          ? 'py-10 md:py-14 bg-stone-100/80'
          : uiVersion === 'v2'
            ? 'bg-transparent py-8 md:py-12'
            : 'py-8 md:py-12'
      }
    >
      <div className={`${PAGE_SHELL} mb-6 flex items-center justify-between gap-4`}>
        <motion.h2
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className={headingClass}
        >
          {title}
        </motion.h2>
        <motion.a
          href="#"
          initial={{ opacity: 0, x: 12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.03 }}
          className={viewAllClass}
        >
          {tRow('viewAll')}
        </motion.a>
      </div>

      <div
        className={`${PAGE_SHELL} relative`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {!contentFits && (
          <>
            <motion.button
              type="button"
              aria-label={tRow('prevAria')}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={goPrev}
              className={arrowBtnClassLeft}
            >
              <ChevronLeft className={arrowIconClass} strokeWidth={2.25} />
            </motion.button>
            <motion.button
              type="button"
              aria-label={tRow('nextAria')}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={goNext}
              className={arrowBtnClassRight}
            >
              <ChevronRight className={arrowIconClass} strokeWidth={2.25} />
            </motion.button>
          </>
        )}

        <div
          ref={viewportRef}
          className={`overflow-hidden pb-2 ${contentFits ? 'mx-0 flex justify-center px-1' : 'mx-9 sm:mx-10 md:mx-12'}`}
        >
          <motion.div
            className="flex w-max gap-4 md:gap-6"
            animate={{ x: contentFits ? 0 : -index * step }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          >
            {films.map((film, i) => (
              <FilmCard key={film.id} film={film} index={i} uiVersion={uiVersion} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
