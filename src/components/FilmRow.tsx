'use client';

import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
} from 'react';
import Image from 'next/image';
import { Clapperboard, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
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
  const avgRating = film.avgRating ?? 4.8;

  const cardShell =
    uiVersion === 'v3'
      ? 'group relative shrink-0 w-48 md:w-64 aspect-[2/3] cursor-pointer overflow-hidden rounded-lg bg-white shadow-md shadow-stone-900/10 ring-1 ring-stone-200 transition-all duration-300 ease-out will-change-transform group-hover:shadow-2xl'
      : uiVersion === 'v2'
        ? 'group relative shrink-0 w-48 md:w-64 aspect-[2/3] cursor-pointer overflow-hidden rounded-2xl shadow-[0_18px_44px_-18px_rgba(0,35,70,0.42)] ring-1 ring-white/20 transition-all duration-300 ease-out will-change-transform'
        : 'group relative shrink-0 w-48 md:w-64 aspect-[2/3] cursor-pointer overflow-hidden rounded-xl bg-brand-black shadow-xl shadow-black/50 ring-1 ring-white/10 transition-all duration-300 ease-out will-change-transform';

  const overlay =
    uiVersion === 'v3'
      ? 'pointer-events-none absolute inset-0 z-[4] flex flex-col justify-end bg-linear-to-t from-stone-950/96 via-stone-900/55 to-stone-900/15 p-4'
      : uiVersion === 'v2'
        ? 'pointer-events-none absolute inset-0 z-[4] flex flex-col justify-end bg-linear-to-t from-[#040b14]/96 via-[#040b14]/52 to-transparent p-4'
        : 'pointer-events-none absolute inset-0 z-[4] flex flex-col justify-end bg-linear-to-t from-brand-black via-brand-black/48 to-transparent p-4';

  const badgeClass =
    uiVersion === 'v3'
      ? 'text-[10px] font-bold px-1.5 py-0.5 bg-brand-blue text-white rounded-sm'
      : uiVersion === 'v2'
        ? 'rounded-full border border-white/12 bg-[#040b14]/88 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-100'
        : 'rounded px-1.5 py-0.5 text-[10px] font-bold text-white bg-brand-blue';

  const clapperPill =
    uiVersion === 'v3'
      ? 'mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm'
      : uiVersion === 'v2'
        ? 'mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-200/30 bg-[#040b14]/80 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-50 backdrop-blur-sm'
        : 'mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm';

  const hoverRim =
    uiVersion === 'v3'
      ? 'pointer-events-none absolute inset-0 z-[6] rounded-[inherit] opacity-0 shadow-none ring-0 transition-all duration-300 group-hover:opacity-100 group-hover:shadow-[0_0_0_2px_rgba(0,114,206,0.65),0_0_36px_-6px_rgba(0,114,206,0.35)]'
      : uiVersion === 'v2'
        ? 'pointer-events-none absolute inset-0 z-[6] rounded-[inherit] opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:shadow-[0_0_0_2px_rgba(186,230,253,0.55),0_0_40px_-8px_rgba(255,255,255,0.2)]'
        : 'pointer-events-none absolute inset-0 z-[6] rounded-[inherit] opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:shadow-[0_0_0_2px_rgba(0,114,206,0.75),0_0_42px_-8px_rgba(0,114,206,0.45)]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-32px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className={`${cardShell} group-hover:-translate-y-2`}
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
        className="z-0 object-cover transition-[transform,filter] duration-500 ease-out will-change-transform group-hover:scale-[1.09] group-hover:brightness-110"
        referrerPolicy="no-referrer"
      />

      <div className={overlay}>
        <div className="mb-2 flex items-center gap-2">
          <span className={badgeClass}>{film.rating}</span>
          <div className="flex items-center gap-1 text-[10px] text-white/90">
            <Star size={10} fill="currentColor" className="text-yellow-400" />
            <span>{avgRating.toFixed(1)}</span>
          </div>
        </div>
        <h3 className="mb-1 line-clamp-1 text-sm font-bold text-white md:text-base">
          {film.title}
        </h3>
        <p className="mb-1 text-[10px] text-white/85">
          {film.year} • {film.genres[0]}
        </p>
        <div className={clapperPill}>
          <Clapperboard className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
          <span>{t('viewSheet')}</span>
        </div>
      </div>

      <Link
        href={`/film/${film.id}`}
        className="absolute inset-0 z-[5] rounded-[inherit]"
        aria-label={t('enterDetailAria', { title: film.title })}
      />

      <div className={hoverRim} aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 z-[6] overflow-hidden rounded-[inherit]"
        aria-hidden
      >
        <div className="absolute inset-y-0 left-0 w-[55%] -translate-x-full skew-x-[-16deg] bg-linear-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[220%] group-hover:opacity-100" />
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
      ? 'text-xl md:text-2xl font-bold tracking-tight text-stone-900'
      : uiVersion === 'v2'
        ? 'text-xl font-semibold tracking-tight text-white drop-shadow-sm md:text-2xl'
        : 'text-xl md:text-2xl font-bold tracking-tight text-white';

  const viewAllClass =
    uiVersion === 'v3'
      ? 'text-xs font-bold uppercase tracking-widest text-blue-900 hover:text-blue-950 transition-colors shrink-0'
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
