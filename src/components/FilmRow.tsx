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
  /** Carrusel con scroll: aplica snap al ítem. */
  snapStart?: boolean;
}

export function FilmCard({ film, index, snapStart = false }: FilmCardProps) {
  const t = useTranslations('film');
  const genresShort = film.genres.slice(0, 2).join(
    film.genres.length > 1 ? ' · ' : '',
  );
  const metaLine = cardMetaLine(film);
  const cardOuter =
    'group relative flex min-h-0 w-40 shrink-0 cursor-pointer flex-col self-stretch overflow-hidden rounded-lg bg-brand-black shadow-xl shadow-black/50 ring-1 ring-white/10 transition-all duration-300 ease-out will-change-transform sm:w-44 md:w-52 md:rounded-xl';

  const posterWrap =
    'relative aspect-[2/3] w-full shrink-0 overflow-hidden bg-zinc-950';

  const infoWrap =
    'flex min-h-0 flex-1 flex-col border-t border-white/10 bg-brand-black p-2.5 md:p-3';

  const badgeClass =
    'inline-flex w-fit rounded px-1.5 py-0.5 text-[10px] font-bold text-white bg-brand-blue';

  const clapperPill =
    'pointer-events-none inline-flex w-fit max-w-full shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white';

  const hoverRim =
    'pointer-events-none absolute inset-0 z-[4] opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:shadow-[0_0_0_2px_rgba(0,114,206,0.75),0_0_42px_-8px_rgba(0,114,206,0.45)]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-32px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className={`${cardOuter} ${snapStart ? 'snap-start' : ''} group-hover:-translate-y-2`}
      data-role="film-card"
    >
      <div className={posterWrap}>
        <Image
          src={film.thumbnail}
          alt={t('posterAlt', {
            title: film.title,
            year: formatFilmYear(film.year),
            genres: genresShort,
          })}
          fill
          sizes="(max-width: 640px) 160px, (max-width: 768px) 176px, 208px"
          className="object-cover transition-[transform,filter] duration-500 ease-out will-change-transform group-hover:scale-[1.06] group-hover:brightness-110"
          referrerPolicy="no-referrer"
        />
        <div className={hoverRim} aria-hidden />
        <div
          className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
          aria-hidden
        >
          <div className="absolute inset-y-0 left-0 w-[55%] -translate-x-full skew-x-[-16deg] bg-linear-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[220%] group-hover:opacity-100" />
        </div>
      </div>

      <div className={infoWrap}>
        <div className="flex min-h-[1.25rem] shrink-0 items-start">
          {hasDisplayableFilmMeta(film.rating) ? (
            <span className={badgeClass}>{film.rating}</span>
          ) : null}
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-white">
              {film.title}
            </h3>
            <p className="line-clamp-2 min-h-[2rem] text-[11px] leading-snug text-white/80 md:min-h-[2.125rem] md:text-xs">
              {metaLine}
            </p>
          </div>
          <div className={clapperPill} data-role="film-card-cta">
            <Clapperboard className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
            <span>{t('viewSheet')}</span>
          </div>
        </div>
      </div>

      <Link
        href={`/film/${film.id}`}
        className="absolute inset-0 z-[10] rounded-[inherit]"
        aria-label={t('enterDetailAria', { title: film.title })}
      />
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
    const sm = window.matchMedia('(min-width: 640px)').matches;
    const cardW = md ? 208 : sm ? 176 : 160;
    const gap = md ? 20 : 12;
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
    <section className="relative z-0 py-6 md:py-9">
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
            className={`flex w-max items-stretch gap-3 md:gap-5 ${contentFits ? '' : 'snap-x snap-mandatory'}`}
          >
            {films.map((film, i) => (
              <FilmCard
                key={film.id}
                film={film}
                index={i}
                snapStart={!contentFits}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
