'use client';

import Image from 'next/image';
import { ChevronRight, Clapperboard, LayoutGrid } from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import { formatFilmYear } from '@/lib/filmYear';

const CAROUSEL_MS = 7500;

function useHeroCarousel(films: Film[]) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const safeLen = Math.max(1, films.length);
  const film = films[index % safeLen] ?? films[0];

  const go = useCallback(
    (dir: -1 | 1) => {
      setIndex((i) => (i + dir + safeLen) % safeLen);
    },
    [safeLen],
  );

  useEffect(() => {
    if (films.length <= 1 || reduceMotion) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % films.length);
    }, CAROUSEL_MS);
    return () => window.clearInterval(id);
  }, [films.length, reduceMotion]);

  return { index, setIndex, film, go, safeLen };
}

function HeroPrincipalNav({
  films,
  index,
  go,
}: {
  films: Film[];
  index: number;
  go: (dir: -1 | 1) => void;
}) {
  const t = useTranslations('hero');
  if (films.length <= 1) return null;

  const nextArrow =
    'pointer-events-auto rounded-full border border-white/25 bg-black/55 p-2.5 text-white shadow-lg backdrop-blur-md transition-all hover:bg-black/75 md:opacity-0 md:group-hover/banner:opacity-100';

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {t('carouselStatus', { current: index + 1, total: films.length })}
      </span>

      <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-[24] flex items-center justify-end px-1 sm:px-3 md:px-5">
        <button
          type="button"
          onClick={() => go(1)}
          className={nextArrow}
          aria-label={t('carouselNextAria')}
        >
          <ChevronRight size={24} strokeWidth={2.25} />
        </button>
      </div>
    </>
  );
}

function HeroCtas({ film }: { film: Film }) {
  const tHero = useTranslations('hero');
  const tFilm = useTranslations('film');

  const primary =
    'inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-neutral-900 shadow-lg shadow-black/30 transition-colors duration-300 hover:bg-[#0072ce] hover:text-white';

  const secondary =
    'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/18';

  return (
    <div className="flex flex-wrap items-center gap-3 md:gap-4">
      <Link href={`/film/${film.id}`} className={primary}>
        <Clapperboard size={18} strokeWidth={2} aria-hidden />
        {tFilm('viewSheet')}
      </Link>
      <Link href="/browse" className={secondary}>
        <LayoutGrid size={18} strokeWidth={2} aria-hidden />
        {tHero('browseCatalogCta')}
      </Link>
    </div>
  );
}

function HeroCinematic({ films }: { films: Film[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, film, go } = useHeroCarousel(films);

  return (
    <section className="group/banner relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            className="absolute inset-0 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={film.backdrop}
              alt={t('backdropAlt', { title: film.title, year: formatFilmYear(film.year) })}
              fill
              priority
              sizes="100vw"
              className="object-cover scale-105 animate-pulse-slow"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-linear-to-t from-brand-black via-brand-black/40 to-transparent" />
        {/* Oscurece bajo la barra fija para que el backdrop no “pise” el header. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[21] h-28 bg-linear-to-b from-brand-black from-[42%] to-transparent md:h-36" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,5,5,0.55) 0%, rgba(5,5,5,0.2) 32%, transparent 58%)',
          }}
        />
      </div>

      <div
        className={`relative z-10 h-full ${PAGE_SHELL} flex flex-col justify-end pb-28 pt-28 md:pb-36 md:pt-32`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: reduceMotion ? 0 : 0.45 }}
            className="max-w-2xl"
          >
            <h1 className="sr-only">{t('h1Sr')}</h1>
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur-md">
                {t('principalBadge')}
              </span>
              <span className="text-sm font-medium text-white/90">
                {formatFilmYear(film.year)}
              </span>
            </div>

            <h2
              className="mb-4 max-w-[20ch] text-balance font-bold leading-[0.92] tracking-tighter text-white [font-size:clamp(2.4rem,5.6vw,5.25rem)] md:[font-size:clamp(2.85rem,5.6vw,5.75rem)] [overflow-wrap:anywhere] line-clamp-3"
            >
              {film.title}
            </h2>

            <p className="mb-8 line-clamp-3 text-lg leading-relaxed text-white/90 md:text-xl">
              {film.description}
            </p>

            <div className="mb-10 md:mb-14">
              <HeroCtas film={film} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav films={films} index={index} go={go} />
    </section>
  );
}

export default function HeroByVersion({ films }: { films: Film[] }) {
  const list = films.length > 0 ? films : [];
  if (list.length === 0) return null;
  return <HeroCinematic films={list} />;
}
