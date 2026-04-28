'use client';

import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
} from 'react';
import Image from 'next/image';
import { Clapperboard, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import { formatFilmYear, hasDisplayableFilmMeta } from '@/lib/filmYear';

function cardMetaLine(film: Film) {
  const y = formatFilmYear(film.year);
  const parts: string[] = [];
  if (y) parts.push(y);
  if (hasDisplayableFilmMeta(film.duration)) parts.push(film.duration.trim());
  const genresShort = film.genres.slice(0, 2).join(film.genres.length > 1 ? ' · ' : '');
  if (genresShort) parts.push(genresShort);
  return parts.join(' · ');
}

interface FilmCardProps {
  film: Film;
  index: number;
}

export function FilmCard({ film, index }: FilmCardProps) {
  const t = useTranslations('film');
  const genresShort = film.genres.slice(0, 2).join(
    film.genres.length > 1 ? ' · ' : '',
  );
  const metaLine = cardMetaLine(film);
  const cardShell =
    'group relative shrink-0 w-48 md:w-64 aspect-[2/3] cursor-pointer overflow-hidden rounded-xl bg-brand-black shadow-xl shadow-black/50 ring-1 ring-white/10 transition-all duration-300 ease-out will-change-transform';

  const overlay =
    'pointer-events-none absolute inset-0 z-[4] flex flex-col justify-end bg-linear-to-t from-brand-black via-brand-black/48 to-transparent p-4';

  const badgeClass =
    'rounded px-1.5 py-0.5 text-[10px] font-bold text-white bg-brand-blue';

  const clapperPill =
    'mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm';

  const hoverRim =
    'pointer-events-none absolute inset-0 z-[6] rounded-[inherit] opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:shadow-[0_0_0_2px_rgba(0,114,206,0.75),0_0_42px_-8px_rgba(0,114,206,0.45)]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-32px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className={`${cardShell} group-hover:-translate-y-2`}
      data-role="film-card"
    >
      <Image
        src={film.thumbnail}
        alt={t('posterAlt', {
          title: film.title,
          year: formatFilmYear(film.year),
          genres: genresShort,
        })}
        fill
        sizes="(max-width: 768px) 192px, 256px"
        className="z-0 object-cover transition-[transform,filter] duration-500 ease-out will-change-transform group-hover:scale-[1.09] group-hover:brightness-110"
        referrerPolicy="no-referrer"
      />

      <div className={overlay}>
        {hasDisplayableFilmMeta(film.rating) ? (
          <div className="mb-2 flex items-center gap-2">
            <span className={badgeClass}>{film.rating}</span>
          </div>
        ) : null}
        <h3 className="mb-1 line-clamp-1 text-sm font-bold text-white md:text-base">
          {film.title}
        </h3>
        <p className="mb-1 line-clamp-2 text-[10px] text-white/85">{metaLine}</p>
        <div className={clapperPill} data-role="film-card-cta">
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
  films: Film[];
}

function useCarouselScrollMetrics(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  innerRef: React.RefObject<HTMLDivElement | null>,
  filmCount: number,
) {
  const [step, setStep] = useState(208);
  const [contentFits, setContentFits] = useState(false);

  const measure = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const md = window.matchMedia('(min-width: 768px)').matches;
    const cardW = md ? 256 : 192;
    const gap = md ? 24 : 16;
    const s = cardW + gap;
    const maxScroll = Math.max(0, vp.scrollWidth - vp.clientWidth);
    setContentFits(maxScroll <= 1);
    setStep(s);
  }, [filmCount]);

  useLayoutEffect(() => {
    const run = () => {
      requestAnimationFrame(() => measure());
    };
    run();
    const vp = viewportRef.current;
    const inner = innerRef.current;
    const ro = new ResizeObserver(() => run());
    if (vp) ro.observe(vp);
    if (inner) ro.observe(inner);
    window.addEventListener('resize', run);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', run);
    };
  }, [measure, viewportRef, innerRef, filmCount]);

  return { step, contentFits };
}

export function FilmRow({ films }: FilmRowProps) {
  const tRow = useTranslations('filmRow');

  const viewportRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const { step, contentFits } = useCarouselScrollMetrics(
    viewportRef,
    innerRef,
    films.length,
  );

  const scrollByStep = useCallback((dir: -1 | 1) => {
    const el = viewportRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    if (dir === 1) {
      if (el.scrollLeft >= max - 2) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else if (el.scrollLeft <= 2) {
      el.scrollTo({ left: max, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: -step, behavior: 'smooth' });
    }
  }, [step]);

  useEffect(() => {
    if (paused || contentFits || films.length <= 1) return;
    const id = window.setInterval(() => {
      scrollByStep(1);
    }, 5000);
    return () => window.clearInterval(id);
  }, [paused, contentFits, films.length, scrollByStep]);

  const goPrev = () => scrollByStep(-1);
  const goNext = () => scrollByStep(1);

  const arrowBtnClassLeft =
    'absolute left-0 sm:left-1 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-brand-black/80 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/15 md:h-12 md:w-12';

  const arrowBtnClassRight =
    'absolute right-0 sm:right-1 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-brand-black/80 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/15 md:h-12 md:w-12';

  const arrowIconClass = 'h-6 w-6 shrink-0 text-white';

  const trackClass = contentFits
    ? 'mx-0 flex justify-center overflow-x-hidden px-1 pb-1'
    : 'scrollbar-none mx-0 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth pb-1 md:mx-12';

  return (
    <section className="relative z-0 py-8 md:py-12">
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
              className={`${arrowBtnClassLeft} hidden md:flex`}
            >
              <ChevronLeft className={arrowIconClass} strokeWidth={2.25} />
            </motion.button>
            <motion.button
              type="button"
              aria-label={tRow('nextAria')}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={goNext}
              className={`${arrowBtnClassRight} hidden md:flex`}
            >
              <ChevronRight className={arrowIconClass} strokeWidth={2.25} />
            </motion.button>
          </>
        )}

        <div ref={viewportRef} className={trackClass}>
          <div
            ref={innerRef}
            className={`flex w-max gap-4 md:gap-6 ${contentFits ? '' : 'snap-x snap-mandatory'}`}
          >
            {films.map((film, i) => (
              <div key={film.id} className={contentFits ? '' : 'snap-start'}>
                <FilmCard film={film} index={i} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
