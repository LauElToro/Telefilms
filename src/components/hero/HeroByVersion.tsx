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
import type { HeroSlide } from '@/lib/cms/films';

const CAROUSEL_MS = 7500;

type Slide = HeroSlide;

function slideKey(s: Slide): string {
  return s.kind === 'film' ? `film:${s.film.id}` : `banner:${s.banner.id}`;
}

function slideBackdrop(s: Slide): { src: string; altTitle: string; year: number } {
  if (s.kind === 'film') {
    return { src: s.film.backdrop, altTitle: s.film.title, year: s.film.year };
  }
  const t = (s.banner.title ?? '').trim();
  return {
    src: s.banner.imageUrl,
    altTitle: t || 'Telefilms',
    year: s.banner.year ?? new Date().getFullYear(),
  };
}

function slideTitle(s: Slide): string {
  return s.kind === 'film' ? s.film.title : (s.banner.title ?? '').trim();
}

function slideDescription(s: Slide): string {
  return s.kind === 'film' ? s.film.description : (s.banner.subtitle ?? '').trim();
}

function useHeroCarousel(slides: Slide[]) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const safeLen = Math.max(1, slides.length);
  const slide = slides[index % safeLen] ?? slides[0];

  const go = useCallback(
    (dir: -1 | 1) => {
      setIndex((i) => (i + dir + safeLen) % safeLen);
    },
    [safeLen],
  );

  useEffect(() => {
    if (slides.length <= 1 || reduceMotion) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, CAROUSEL_MS);
    return () => window.clearInterval(id);
  }, [slides.length, reduceMotion]);

  return { index, setIndex, slide, go, safeLen };
}

function HeroPrincipalNav({
  slides,
  index,
  go,
}: {
  slides: Slide[];
  index: number;
  go: (dir: -1 | 1) => void;
}) {
  const t = useTranslations('hero');
  if (slides.length <= 1) return null;

  const nextArrow =
    'pointer-events-auto rounded-full border border-white/25 bg-black/55 p-2.5 text-white shadow-lg backdrop-blur-md transition-all hover:bg-black/75 md:opacity-0 md:group-hover/banner:opacity-100';

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {t('carouselStatus', { current: index + 1, total: slides.length })}
      </span>

      <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-[24] hidden items-center justify-end px-1 sm:px-3 md:flex md:px-5">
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

function HeroCtas({ slide }: { slide: Slide }) {
  const tHero = useTranslations('hero');
  const tFilm = useTranslations('film');

  const primary =
    'inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-neutral-900 shadow-lg shadow-black/30 transition-colors duration-300 hover:bg-[#0072ce] hover:text-white';

  const secondary =
    'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/18';

  const bannerLinkRaw = slide.kind === 'banner' ? (slide.banner.linkUrl ?? '').trim() : '';
  const bannerLink = (() => {
    if (!bannerLinkRaw) return '';
    try {
      const u = new URL(bannerLinkRaw);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
      return bannerLinkRaw;
    } catch {
      return '';
    }
  })();
  const showBannerCta = slide.kind === 'banner' && Boolean(bannerLink);
  const showFilmCtas = slide.kind === 'film';
  if (!showFilmCtas && !showBannerCta) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 md:gap-4">
      {slide.kind === 'film' ? (
        <Link href={`/film/${slide.film.id}`} className={primary}>
          <Clapperboard size={18} strokeWidth={2} aria-hidden />
          {tFilm('viewSheet')}
        </Link>
      ) : showBannerCta ? (
        <a href={bannerLink} target="_blank" rel="noopener noreferrer" className={primary}>
          <Clapperboard size={18} strokeWidth={2} aria-hidden />
          {tHero('readMore')}
        </a>
      ) : null}
      {slide.kind === 'film' ? (
        <Link href="/browse" className={secondary}>
          <LayoutGrid size={18} strokeWidth={2} aria-hidden />
          {tHero('browseCatalogCta')}
        </Link>
      ) : null}
    </div>
  );
}

function HeroCinematic({ slides }: { slides: Slide[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, slide, go } = useHeroCarousel(slides);
  const backdrop = slideBackdrop(slide);

  return (
    <section data-role="hero" className="group/banner relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slideKey(slide)}
            className="absolute inset-0 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={backdrop.src}
              alt={t('backdropAlt', { title: backdrop.altTitle, year: formatFilmYear(backdrop.year) })}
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
        className={
          `relative z-10 h-full ${PAGE_SHELL} flex flex-col justify-end ` +
          `pb-24 pt-[10.5rem] max-[420px]:pt-[11.25rem] md:pb-36 md:pt-32`
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slideKey(slide)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: reduceMotion ? 0 : 0.45 }}
            className="max-w-2xl"
          >
            <h1 className="sr-only">{t('h1Sr')}</h1>
            <div data-hero-text>
              <div className="mb-4">
                {slide.kind === 'film' || slide.banner.year ? (
                  <span className="text-sm font-medium text-white/90">
                    {formatFilmYear(backdrop.year)}
                  </span>
                ) : null}
              </div>

              {slideTitle(slide) ? (
                <h2
                  className="mb-4 max-w-[20ch] text-balance font-bold leading-[0.92] tracking-tighter text-white [font-size:clamp(2.4rem,5.6vw,5.25rem)] md:[font-size:clamp(2.85rem,5.6vw,5.75rem)] [overflow-wrap:anywhere] line-clamp-3"
                >
                  {slideTitle(slide)}
                </h2>
              ) : null}

              {slideDescription(slide) ? (
                <p className="mb-8 line-clamp-3 text-lg leading-relaxed text-white/90 md:text-xl">
                  {slideDescription(slide)}
                </p>
              ) : null}
            </div>

            <div className="mb-10 md:mb-14">
              <HeroCtas slide={slide} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav slides={slides} index={index} go={go} />
    </section>
  );
}

export default function HeroByVersion({ slides }: { slides: Slide[] }) {
  const list = slides.length > 0 ? slides : [];
  if (list.length === 0) return null;
  return <HeroCinematic slides={list} />;
}
