'use client';

import Image from 'next/image';
import { ChevronDown, ChevronLeft, ChevronRight, Clapperboard, LayoutGrid } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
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
    altTitle: t || 'Diamond Films',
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

  const arrowBtn =
    'pointer-events-auto rounded-full border border-white/25 bg-black/55 p-2.5 text-white shadow-lg backdrop-blur-md transition-all hover:bg-black/75';

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {t('carouselStatus', { current: index + 1, total: slides.length })}
      </span>

      <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-[24] hidden md:block">
        {/* Zonas de hover: solo se muestran flechas al pasar por los extremos */}
        <div className="pointer-events-auto group/hero-prev absolute inset-y-0 left-0 flex w-16 items-center justify-start px-1 sm:w-20 sm:px-3 md:w-24 md:px-5 lg:w-28">
          <button
            type="button"
            onClick={() => go(-1)}
            className={`${arrowBtn} opacity-0 transition-opacity group-hover/hero-prev:opacity-100`}
            aria-label={t('carouselPrevAria')}
          >
            <ChevronLeft size={24} strokeWidth={2.25} />
          </button>
        </div>

        <div className="pointer-events-auto group/hero-next absolute inset-y-0 right-0 flex w-16 items-center justify-end px-1 sm:w-20 sm:px-3 md:w-24 md:px-5 lg:w-28">
          <button
            type="button"
            onClick={() => go(1)}
            className={`${arrowBtn} opacity-0 transition-opacity group-hover/hero-next:opacity-100`}
            aria-label={t('carouselNextAria')}
          >
            <ChevronRight size={24} strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </>
  );
}

function HeroCtas({ slide }: { slide: Slide }) {
  const tHero = useTranslations('hero');
  const tFilm = useTranslations('film');

  const primary =
    'inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-neutral-900 shadow-lg shadow-black/30 transition-colors duration-300 hover:bg-[#0072ce] hover:text-white md:px-6 md:py-3';

  const secondary =
    'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/18 md:px-6 md:py-3';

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

function HeroScrollCue() {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();

  const scrollToCatalog = useCallback(() => {
    document.getElementById(HOME_CATALOG_ANCHOR_ID)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [reduceMotion]);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[26] flex justify-center pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-6 md:pb-4 md:pt-8">
      <m.button
        type="button"
        onClick={scrollToCatalog}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/22 bg-black/40 text-white/95 shadow-lg shadow-black/40 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-black/60 hover:text-white md:h-12 md:w-12"
        aria-label={t('scrollDownAria')}
      >
        {reduceMotion ? (
          <ChevronDown className="h-6 w-6 md:h-7 md:w-7" strokeWidth={2.25} aria-hidden />
        ) : (
          <m.span
            aria-hidden
            className="flex items-center justify-center"
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-6 w-6 md:h-7 md:w-7" strokeWidth={2.25} />
          </m.span>
        )}
      </m.button>
    </div>
  );
}

function HeroCinematic({ slides }: { slides: Slide[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, slide, go } = useHeroCarousel(slides);
  const backdrop = slideBackdrop(slide);

  return (
    <section data-role="hero" className="group/banner relative w-full overflow-hidden">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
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
              priority={index === 0}
              fetchPriority={index === 0 ? 'high' : 'low'}
              sizes="100vw"
              className="object-cover scale-105 animate-pulse-slow"
              referrerPolicy="no-referrer"
            />
          </m.div>
        </AnimatePresence>
        {/* Velado negro-azulado (más claro que #050505 + algo de azul). Opacidades medias: menos pesado que el original, sin desaparecer. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(12, 16, 32, 0.84) 0%, rgba(12, 16, 32, 0.44) 44%, rgba(12, 16, 32, 0.14) 72%, transparent 100%)',
          }}
        />
        {/* Banda superior bajo el header (misma familia cromática, un poco más suave que antes). */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[21] h-28 md:h-36"
          style={{
            background:
              'linear-gradient(to bottom, rgba(12, 16, 32, 0.72) 0%, rgba(12, 16, 32, 0.26) 52%, transparent 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(12, 16, 32, 0.5) 0%, rgba(12, 16, 32, 0.2) 32%, transparent 58%)',
          }}
        />
      </div>

      <div
        className={
          `relative z-10 flex min-h-[100dvh] w-full flex-col justify-end ${PAGE_SHELL} ` +
          `pb-28 pt-[9.5rem] max-[420px]:pt-[10rem] md:pb-32 md:pt-28 lg:pb-36`
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={slideKey(slide)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: reduceMotion ? 0 : 0.45 }}
            className={
              slides.length > 1 ? 'max-w-2xl md:ml-12 lg:ml-14' : 'max-w-2xl'
            }
          >
            <h1 className="sr-only">{t('h1Sr')}</h1>
            <div data-hero-text>
              <div className="mb-2 md:mb-3">
                {slide.kind === 'film' || slide.banner.year ? (
                  <span className="text-xs font-medium text-white/90 md:text-sm">
                    {formatFilmYear(backdrop.year)}
                  </span>
                ) : null}
              </div>

              {slideTitle(slide) ? (
                <h2
                  className="mb-3 max-w-[24ch] pb-[0.15em] text-balance font-bold leading-snug tracking-tight text-white [font-size:clamp(1.35rem,2.85vw,2.65rem)] md:[font-size:clamp(1.5rem,2.5vw,2.9rem)] [overflow-wrap:anywhere] line-clamp-3"
                >
                  {slideTitle(slide)}
                </h2>
              ) : null}

              {slideDescription(slide) ? (
                <p className="mb-5 line-clamp-3 text-base leading-relaxed text-white/88 md:mb-6 md:text-lg">
                  {slideDescription(slide)}
                </p>
              ) : null}
            </div>

            <div className="mb-2 md:mb-4">
              <HeroCtas slide={slide} />
            </div>
          </m.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav slides={slides} index={index} go={go} />
      <HeroScrollCue />
    </section>
  );
}

export default function HeroByVersion({ slides }: { slides: Slide[] }) {
  const list = slides.length > 0 ? slides : [];
  if (list.length === 0) return null;
  return <HeroCinematic slides={list} />;
}
