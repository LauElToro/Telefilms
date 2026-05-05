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
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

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
  snapStart?: boolean;
  /** Ancho fijo del poster+card en carrusel (px). */
  widthPx?: number;
}

export function FilmCard({ film, index, snapStart = false, widthPx }: FilmCardProps) {
  const t = useTranslations('film');
  const genresShort = film.genres.slice(0, 2).join(
    film.genres.length > 1 ? ' · ' : '',
  );
  const metaLine = cardMetaLine(film);
  const cardOuter =
    'group relative flex w-full min-h-0 cursor-pointer flex-col overflow-hidden rounded-lg bg-brand-black shadow-xl shadow-black/50 ring-1 ring-white/10 transition-all duration-300 ease-out will-change-transform md:rounded-xl';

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

  const fixedStyle =
    typeof widthPx === 'number'
      ? ({
          width: widthPx,
          maxWidth: widthPx,
          flexGrow: 0,
          flexShrink: 0,
        } as const)
      : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-32px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className={`${cardOuter} ${snapStart ? 'snap-start' : ''} group-hover:-translate-y-2`}
      data-role="film-card"
      style={fixedStyle}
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
          className="object-contain transition-[transform,filter] duration-500 ease-out will-change-transform group-hover:scale-[1.04] group-hover:brightness-110"
          referrerPolicy="no-referrer"
          unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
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

/** Ancho de contenido descontando padding del elemento (para no “romper” el corte a la derecha). */
function contentInnerWidthPx(el: HTMLElement): number {
  const cs = window.getComputedStyle(el);
  const pl = Number.parseFloat(cs.paddingLeft) || 0;
  const pr = Number.parseFloat(cs.paddingRight) || 0;
  return Math.max(0, el.clientWidth - pl - pr);
}

export function FilmRow({ films }: FilmRowProps) {
  const tRow = useTranslations('filmRow');
  const viewportRef = useRef<HTMLDivElement>(null);

  /** Layout del carrusel: recalculo único desde el ancho real del viewport. */
  const [layout, setLayout] = useState(() => ({
    cardW: 168,
    gap: 24 as number,
    overflowX: true,
    /** Espacio residual para no mostrar parte de una card siguiente (hueco dentro del mismo viewport). */
    slackPx: 0,
  }));

  const recomputeLayout = useCallback(() => {
    const vp = viewportRef.current;
    const count = films.length;
    if (!vp || count === 0) return;

    const md = window.matchMedia('(min-width: 768px)').matches;
    /** Debe coincidir con clases Tailwind del track: `gap-4` (16px) / `md:gap-6` (24px) */
    const gap = md ? 24 : 16;

    const inner = contentInnerWidthPx(vp);

    /**
     * Desktop: tamaño para **5 huecos visibles** si hay suficientes títulos.
     * (No usar `Math.min(..., filmCount)` de forma que baje slots por error con listas grandes.)
     */
    const slotsMd = count >= 5 ? 5 : Math.max(1, count);

    /** Mobile/tablet angosto: 2–5 según espacio útil */
    const slotsMb = Math.max(
      1,
      Math.min(
        count,
        Math.max(2, Math.min(5, Math.floor((inner + gap) / (154 + gap)))),
      ),
    );

    const slots = md ? slotsMd : slotsMb;

    /** Maximizar ancho útil dentro del viewport visible (slots cards + gaps sin “borde” ficticio). */
    let cardW = Math.floor(
      (inner - gap * Math.max(0, slots - 1)) / Math.max(1, slots),
    );
    if (md) {
      cardW = Math.min(cardW, 190);
      cardW = Math.max(136, cardW);
    } else {
      cardW = Math.max(136, cardW);
    }

    /** Gana hasta 1 px/slot más mientras siga entrando el bloque visible (respeta máximos en desktop). */
    const mdMaxCard = md ? 190 : 560;
    while (
      slots * (cardW + 1) + gap * Math.max(0, slots - 1) <= inner &&
      cardW < mdMaxCard
    ) {
      cardW += 1;
    }
    while (
      slots * cardW + gap * Math.max(0, slots - 1) > inner &&
      cardW > 120
    ) {
      cardW -= 1;
    }

    const slackPx = Math.max(
      0,
      inner - (slots * cardW + gap * Math.max(0, slots - 1)),
    );

    /** Ancho físico total de todas las fichas sin comprimirlas */
    const stripW = count * cardW + gap * Math.max(0, count - 1);
    /**
     * En desktop, si hay **más de 5** títulos, siempre carrusel aunque el monitor sea tan ancho
     * que la tira entera “cabe” en `inner` (si no, se ven 10 a la vez sin scroll).
     */
    const overflowX =
      (md && count > 5) ||
      (!md && (stripW > inner + 1 || count > slotsMb)) ||
      (md && count <= 5 && stripW > inner + 1);

    setLayout({ cardW, gap, overflowX, slackPx });
  }, [films.length]);

  useLayoutEffect(() => {
    const run = () => requestAnimationFrame(() => recomputeLayout());
    run();
    const vp = viewportRef.current;
    const ro = new ResizeObserver(() => run());
    if (vp) ro.observe(vp);
    window.addEventListener('resize', run);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', run);
    };
  }, [recomputeLayout]);

  const step = layout.cardW + layout.gap;

  const [paused, setPaused] = useState(false);

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const sync = () => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      setCanPrev(el.scrollLeft > 2);
      setCanNext(el.scrollLeft < maxScroll - 2);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    return () => el.removeEventListener('scroll', sync);
  }, [films.length, layout.cardW, layout.overflowX]);

  const scrollByStep = useCallback(
    (dir: -1 | 1) => {
      const el = viewportRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 0) return;
      if (dir === 1) {
        if (el.scrollLeft >= maxScroll - 2) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          el.scrollBy({ left: step, behavior: 'smooth' });
        }
      } else if (el.scrollLeft > 2) {
        el.scrollBy({ left: -step, behavior: 'smooth' });
      }
    },
    [step],
  );

  useEffect(() => {
    if (paused || !layout.overflowX || films.length <= 1) return;
    const id = window.setInterval(() => scrollByStep(1), 5000);
    return () => window.clearInterval(id);
  }, [paused, layout.overflowX, films.length, scrollByStep]);

  /** Columnas fuera del strip horizontal (desktop). */
  const arrowCol =
    'hidden shrink-0 flex-col justify-center pb-px md:flex md:w-[3.35rem]';

  const arrowBtn =
    'flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-brand-black/90 text-white shadow-lg backdrop-blur-md transition-colors md:h-11 md:w-11 hover:bg-white/15';

  if (films.length === 0) return null;

  return (
    <section className="relative z-0 py-6 md:py-9">
      <div
        className={`${PAGE_SHELL} relative min-w-0`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-2 px-2 sm:px-3 md:gap-5 md:px-4">
          {layout.overflowX ? (
            <div className={arrowCol}>
              {canPrev ? (
                <motion.button
                  type="button"
                  aria-label={tRow('prevAria')}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => scrollByStep(-1)}
                  className={arrowBtn}
                >
                  <ChevronLeft className="h-6 w-6" strokeWidth={2.25} />
                </motion.button>
              ) : (
                <div
                  className="invisible flex h-10 w-10 shrink-0 items-center justify-center md:h-11 md:w-11"
                  aria-hidden
                />
              )}
            </div>
          ) : null}

          <div
            ref={viewportRef}
            className={
              layout.overflowX
                ? [
                    'scrollbar-none min-w-0 flex-1 touch-pan-x',
                    'snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth',
                    // Aire izquierdo + snap: sombra/ring y hover (-translate-y) no se recortan en el viewport.
                    'scroll-pl-3 py-2 pl-3 md:scroll-pl-4 md:py-2.5 md:pl-4',
                  ].join(' ')
                : 'min-w-0 flex-1 overflow-x-hidden py-0.5'
            }
          >
            <div
              className={
                layout.overflowX
                  ? 'flex w-max max-w-none shrink-0 flex-nowrap items-stretch gap-4 md:gap-6'
                  : 'mx-auto flex w-max max-w-none shrink-0 flex-nowrap items-stretch justify-center gap-4 md:gap-6'
              }
              style={
                layout.overflowX && layout.slackPx > 0
                  ? { paddingRight: layout.slackPx }
                  : undefined
              }
            >
              {films.map((film, i) => (
                <FilmCard
                  key={film.id}
                  film={film}
                  index={i}
                  snapStart={layout.overflowX}
                  widthPx={layout.cardW}
                />
              ))}
            </div>
          </div>

          {layout.overflowX ? (
            <div className={arrowCol}>
              <motion.button
                type="button"
                aria-label={tRow('nextAria')}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => scrollByStep(1)}
                className={arrowBtn}
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2.25} />
              </motion.button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
