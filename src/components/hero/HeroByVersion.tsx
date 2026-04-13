'use client';

import Image from 'next/image';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  LayoutGrid,
  Star,
} from 'lucide-react';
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
import { useUiVersion } from '@/components/UiVersionProvider';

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

/** Flechas en los bordes + barra fina de segmentos (sin miniaturas ni puntos). */
function HeroPrincipalNav({
  films,
  index,
  setIndex,
  go,
  variant,
}: {
  films: Film[];
  index: number;
  setIndex: (i: number) => void;
  go: (dir: -1 | 1) => void;
  variant: 'v1' | 'v2' | 'v3';
}) {
  const t = useTranslations('hero');
  if (films.length <= 1) return null;

  const arrow =
    variant === 'v3'
      ? 'rounded-full border border-stone-300 bg-white/95 p-2.5 text-stone-800 shadow-md transition-all hover:border-brand-blue hover:text-brand-blue md:opacity-0 md:group-hover/banner:opacity-100'
      : variant === 'v2'
        ? 'rounded-full border border-white/30 bg-[#040b14]/80 p-2.5 text-cyan-50 shadow-lg backdrop-blur-md transition-all hover:bg-[#040b14] md:opacity-0 md:group-hover/banner:opacity-100'
        : 'rounded-full border border-white/25 bg-black/55 p-2.5 text-white shadow-lg backdrop-blur-md transition-all hover:bg-black/75 md:opacity-0 md:group-hover/banner:opacity-100';

  const segBase =
    variant === 'v3'
      ? 'h-1 min-h-[3px] flex-1 rounded-full bg-stone-300/80 transition-colors hover:bg-stone-400'
      : 'h-1 min-h-[3px] flex-1 rounded-full bg-white/30 transition-colors hover:bg-white/45';
  const segActive =
    variant === 'v3'
      ? 'bg-brand-blue shadow-[0_0_14px_rgba(0,114,206,0.55)]'
      : 'bg-white shadow-[0_0_14px_rgba(255,255,255,0.4)]';

  const progressWrap =
    variant === 'v3'
      ? 'bg-linear-to-t from-stone-100 via-stone-100/70 to-transparent'
      : 'bg-linear-to-t from-black/55 via-black/25 to-transparent';

  const progressBottom =
    variant === 'v3' ? 'bottom-4 md:bottom-6' : 'bottom-20 md:bottom-7';

  return (
    <>
      <nav
        className="pointer-events-none absolute inset-y-0 left-0 right-0 z-[24] flex items-center justify-between px-1 sm:px-3 md:px-5"
        aria-label={t('principalNavAria')}
      >
        <span className="sr-only">
          {t('carouselStatus', { current: index + 1, total: films.length })}
        </span>
        <button
          type="button"
          onClick={() => go(-1)}
          className={`pointer-events-auto ${arrow}`}
          aria-label={t('carouselPrevAria')}
        >
          <ChevronLeft size={24} strokeWidth={2.25} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className={`pointer-events-auto ${arrow}`}
          aria-label={t('carouselNextAria')}
        >
          <ChevronRight size={24} strokeWidth={2.25} />
        </button>
      </nav>

      <div
        className={`pointer-events-none absolute left-0 right-0 z-[24] ${progressBottom} ${progressWrap} pb-3 pt-10 md:px-4 md:pb-4 md:pt-12`}
      >
        <div
          className="pointer-events-auto mx-auto flex w-full max-w-lg gap-1.5 px-4 md:max-w-2xl"
          role="tablist"
        >
          {films.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={t('principalSegmentAria', { n: i + 1 })}
              onClick={() => setIndex(i)}
              className={`${segBase} ${i === index ? segActive : ''}`}
            />
          ))}
        </div>
      </div>
    </>
  );
}

function HeroCtas({
  film,
  variant,
}: {
  film: Film;
  variant: 'v1' | 'v2' | 'v3';
}) {
  const tHero = useTranslations('hero');
  const tFilm = useTranslations('film');
  const avg = film.avgRating ?? 4.8;

  const primary =
    variant === 'v3'
      ? 'inline-flex items-center gap-2 rounded-sm bg-brand-blue px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-700'
      : variant === 'v2'
        ? 'inline-flex items-center gap-2 rounded-xl bg-[#040b14] px-7 py-3.5 text-sm font-semibold text-cyan-50 shadow-xl ring-1 ring-white/10 transition-colors hover:bg-[#0a1f35]'
        : 'inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-neutral-900 shadow-lg shadow-black/30 transition-colors duration-300 hover:bg-[#0072ce] hover:text-white';

  const secondary =
    variant === 'v3'
      ? 'inline-flex items-center gap-2 rounded-sm border border-stone-400 px-7 py-3.5 text-sm font-semibold text-stone-800 transition-colors hover:border-brand-blue hover:text-brand-blue'
      : variant === 'v2'
        ? 'inline-flex items-center gap-2 rounded-xl border border-white/45 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20'
        : 'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/18';

  const ratingChip =
    variant === 'v3'
      ? 'inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-800 shadow-sm'
      : variant === 'v2'
        ? 'inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#040b14]/60 px-4 py-2 text-sm text-cyan-50 backdrop-blur-sm'
        : 'inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-sm';

  return (
    <div className="flex flex-wrap items-center gap-3 md:gap-4">
      <span className={ratingChip}>
        <Star size={16} className="fill-yellow-400 text-yellow-400" aria-hidden />
        <span className="font-semibold tabular-nums">{avg.toFixed(1)}</span>
        <span className={variant === 'v3' ? 'text-stone-500' : 'text-white/70'}>
          {film.rating}
        </span>
      </span>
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

/** V1 — cine full-bleed oscuro + carrusel de destacados. */
function HeroCinematic({ films }: { films: Film[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, setIndex, film, go } = useHeroCarousel(films);

  const scrollPastHero = () => {
    const target = Math.min(
      window.innerHeight * 0.88,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <section className="group/banner relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={film.backdrop}
              alt={t('backdropAlt', { title: film.title, year: film.year })}
              fill
              priority
              sizes="100vw"
              className="object-cover scale-105 animate-pulse-slow"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-linear-to-t from-brand-black via-brand-black/40 to-transparent" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,5,5,0.55) 0%, rgba(5,5,5,0.2) 32%, transparent 58%)',
          }}
        />
      </div>

      <div
        className={`relative z-10 h-full ${PAGE_SHELL} flex flex-col justify-end pb-28 md:pb-36`}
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
                {film.year} • {film.duration}
              </span>
            </div>

            <h2 className="mb-4 text-5xl font-bold leading-tight tracking-tighter text-white md:text-7xl lg:text-8xl">
              {film.title}
            </h2>

            <p className="mb-8 line-clamp-3 text-lg leading-relaxed text-white/90 md:text-xl">
              {film.description}
            </p>

            <div className="mb-10 md:mb-14">
              <HeroCtas film={film} variant="v1" />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav
        films={films}
        index={index}
        setIndex={setIndex}
        go={go}
        variant="v1"
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-8 left-1/2 z-[28] hidden -translate-x-1/2 md:block"
      >
        <button
          type="button"
          onClick={scrollPastHero}
          aria-label={t('scroll')}
          className="group flex flex-col items-center gap-1 rounded-full p-2 text-white/75 outline-none transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          {reduceMotion ? (
            <span aria-hidden className="inline-flex">
              <ChevronDown size={30} strokeWidth={1.35} className="drop-shadow-lg" />
            </span>
          ) : (
            <motion.span
              aria-hidden
              animate={{ y: [0, 9, 0], opacity: [0.65, 1, 0.65] }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: [0.45, 0, 0.55, 1],
              }}
              className="inline-flex will-change-transform"
            >
              <ChevronDown
                size={30}
                strokeWidth={1.35}
                className="drop-shadow-lg transition-transform duration-500 ease-out group-hover:translate-y-0.5"
              />
            </motion.span>
          )}
        </button>
      </motion.div>
    </section>
  );
}

/** V2 — broadcast azul + carrusel. */
function HeroElectric({ films }: { films: Film[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, setIndex, film, go } = useHeroCarousel(films);

  const scrollPastHero = () => {
    const target = Math.min(
      window.innerHeight * 0.88,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <section className="group/banner relative h-screen w-full overflow-hidden rounded-b-[2rem] shadow-[0_32px_80px_-24px_rgba(6,20,40,0.5)] md:rounded-b-[3rem]">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
          >
            <Image
              src={film.backdrop}
              alt={t('backdropAlt', { title: film.title, year: film.year })}
              fill
              priority
              sizes="100vw"
              className="object-cover scale-[1.03]"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-linear-to-t from-[#0096ff] from-20% via-[#0096ff]/45 via-45% to-transparent to-75%" />
        <div className="absolute inset-0 bg-linear-to-br from-[#040b14]/25 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-[#0060a8]/40 to-transparent mix-blend-multiply opacity-80" />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
      </div>

      <div
        className={`relative z-10 h-full ${PAGE_SHELL} flex flex-col justify-end pb-28 md:pb-40`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: reduceMotion ? 0 : 0.42 }}
            className="max-w-3xl"
          >
            <h1 className="sr-only">{t('h1Sr')}</h1>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full border border-white/15 bg-[#040b14]/85 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100 shadow-lg backdrop-blur-md">
                {t('principalBadge')}
              </span>
              <span className="text-sm font-medium text-cyan-50/90">
                {film.year} · {film.duration}
              </span>
            </div>

            <h2
              className="mb-6 text-5xl font-bold leading-[1.02] tracking-tight text-white drop-shadow-[0_6px_32px_rgba(0,0,0,0.35)] sm:text-6xl md:text-7xl"
              style={{
                background:
                  'linear-gradient(115deg, #ffffff 0%, #f0f9ff 45%, #bae6fd 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {film.title}
            </h2>

            <p className="mb-8 max-w-xl border-l-2 border-cyan-200/50 pl-5 text-base leading-relaxed text-white/90 md:text-lg">
              {film.description}
            </p>

            <div className="mb-10 md:mb-14">
              <HeroCtas film={film} variant="v2" />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav
        films={films}
        index={index}
        setIndex={setIndex}
        go={go}
        variant="v2"
      />

      <div className="absolute bottom-8 left-1/2 z-[28] hidden -translate-x-1/2 md:block">
        <button
          type="button"
          onClick={scrollPastHero}
          aria-label={t('scroll')}
          className="rounded-full p-2 text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronDown size={32} strokeWidth={2} className="drop-shadow-md" />
        </button>
      </div>
    </section>
  );
}

/** V3 — editorial + carrusel. */
function HeroJournal({ films }: { films: Film[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, setIndex, film, go } = useHeroCarousel(films);

  return (
    <section className="group/banner relative w-full border-b border-stone-200 bg-stone-100 pt-28 pb-20 md:pt-32 md:pb-28">
      <div className={`${PAGE_SHELL} grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: reduceMotion ? 0 : 0.4 }}
            className="order-2 lg:order-1"
          >
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-blue-900">
              {t('principalBadge')}
            </p>
            <h1 className="sr-only">{t('h1Sr')}</h1>
            <h2 className="mb-4 text-4xl font-bold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl md:text-6xl">
              {film.title}
            </h2>
            <p className="mb-3 text-sm font-medium text-stone-500">
              {film.year} · {film.duration}
            </p>
            <p className="mb-8 max-w-prose text-lg leading-relaxed text-stone-600">
              {film.description}
            </p>
            <div className="mb-6 md:mb-8">
              <HeroCtas film={film} variant="v3" />
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={film.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.45 }}
            className="relative order-1 mx-auto aspect-[4/5] w-full max-w-lg overflow-hidden rounded-sm shadow-[0_32px_64px_-24px_rgba(28,25,23,0.35)] ring-1 ring-stone-300/80 lg:order-2 lg:mx-0 lg:h-[min(72vh,560px)] lg:max-w-none"
          >
            <Image
              src={film.backdrop}
              alt={t('backdropAlt', { title: film.title, year: film.year })}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-stone-900/20 to-transparent" />
          </motion.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav
        films={films}
        index={index}
        setIndex={setIndex}
        go={go}
        variant="v3"
      />
    </section>
  );
}

export default function HeroByVersion({ films }: { films: Film[] }) {
  const { version } = useUiVersion();
  const list = films.length > 0 ? films : [];
  if (list.length === 0) return null;

  if (version === 'v2') return <HeroElectric films={list} />;
  if (version === 'v3') return <HeroJournal films={list} />;
  return <HeroCinematic films={list} />;
}
