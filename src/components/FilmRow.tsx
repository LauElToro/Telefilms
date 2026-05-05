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
  /** Ancho calculado para que entren cards completas. */
  widthPx?: number;
}

export function FilmCard({ film, index, snapStart = false, widthPx }: FilmCardProps) {
  const t = useTranslations('film');
  const genresShort = film.genres.slice(0, 2).join(
    film.genres.length > 1 ? ' · ' : '',
  );
  const metaLine = cardMetaLine(film);
  const cardOuter =
    'group relative flex min-h-0 shrink-0 cursor-pointer flex-col self-stretch overflow-hidden rounded-lg bg-brand-black shadow-xl shadow-black/50 ring-1 ring-white/10 transition-all duration-300 ease-out will-change-transform md:rounded-xl';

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
      style={typeof widthPx === 'number' ? { width: `${widthPx}px` } : undefined}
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
  const [cardWidthPx, setCardWidthPx] = useState<number | undefined>(undefined);
  const [viewportWidthPx, setViewportWidthPx] = useState<number | undefined>(undefined);

  const measure = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const md = window.matchMedia('(min-width: 768px)').matches;
    const sm = window.matchMedia('(min-width: 640px)').matches;
    const gap = md ? 20 : 12;

    // Objetivo: que el viewport muestre solo cards completas (sin "asomar" la siguiente).
    // En lugar de fijar N por breakpoint, lo calculamos dinámicamente en base al ancho real.
    const minCard = md ? 180 : sm ? 160 : 148;
    const maxCard = md ? 224 : sm ? 208 : 180;

    let cardsPerView = Math.max(2, Math.floor((vp.clientWidth + gap) / (minCard + gap)));
    // Pediste un máximo de 5 cards visibles.
    cardsPerView = Math.min(cardsPerView, 5);
    cardsPerView = Math.min(cardsPerView, Math.max(2, filmCount || 2));

    // Ajuste: si la card queda demasiado grande, aumentamos N (hasta el máximo permitido).
    let cardInt = Math.floor((vp.clientWidth - gap * (cardsPerView - 1)) / cardsPerView);
    while (cardsPerView < 5 && cardInt > maxCard) {
      cardsPerView += 1;
      cardInt = Math.floor((vp.clientWidth - gap * (cardsPerView - 1)) / cardsPerView);
    }
    cardInt = Math.max(1, Math.min(cardInt, maxCard));

    const used = cardInt * cardsPerView + gap * (cardsPerView - 1);
    const s = cardInt + gap;
    const maxScroll = Math.max(0, vp.scrollWidth - vp.clientWidth);
    setContentFits(maxScroll <= 1);
    setStep(cardInt + gap);
    setCardWidthPx(cardInt);
    setViewportWidthPx(Math.min(vp.clientWidth, used));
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

  return { step, contentFits, cardWidthPx, viewportWidthPx };
}

export function FilmRow({ films }: FilmRowProps) {
  const tRow = useTranslations('filmRow');

  const viewportRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const { step, contentFits, cardWidthPx, viewportWidthPx } = useCarouselScrollMetrics(
    viewportRef,
    innerRef,
    films.length,
  );

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      setCanPrev(el.scrollLeft > 2);
      setCanNext(el.scrollLeft < max - 2);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    return () => el.removeEventListener('scroll', update);
  }, [films.length, contentFits, cardWidthPx]);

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
    } else {
      // Prev NO hace wrap: solo vuelve si hay scroll real hacia atrás.
      if (el.scrollLeft <= 2) return;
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
    : 'scrollbar-none mx-0 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth pb-1';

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
              disabled={!canPrev}
              className={`${arrowBtnClassLeft} hidden md:flex ${canPrev ? '' : 'pointer-events-none opacity-40'}`}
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

        <div
          ref={viewportRef}
          className={trackClass}
          style={
            !contentFits && typeof viewportWidthPx === 'number'
              ? { maxWidth: `${viewportWidthPx}px`, marginLeft: 'auto', marginRight: 'auto' }
              : undefined
          }
        >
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
                widthPx={!contentFits ? cardWidthPx : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
