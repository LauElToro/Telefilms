'use client';

import SafeImage from '@/components/SafeImage';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
import { formatFilmYear } from '@/lib/filmYear';
import type { HeroSlide } from '@/lib/cms/films';
import { MOTION_DURATION, MOTION_EASE, MOTION_HERO_CROSSFADE } from '@/lib/motion';
import { Link } from '@/i18n/navigation';
import { CTA_SOLID } from '@/components/publicUi';
import { DEFAULT_BANNER_SECONDS } from '@/lib/heroCarousel';
import { isDirectVideoFileUrl } from '@/lib/blobMedia';
import { extractYoutubeVideoId } from '@/lib/youtube';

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

function slideSynopsis(s: Slide): string {
  return (s.kind === 'film' ? s.film.description : s.banner.subtitle ?? '').trim();
}

function slideHref(s: Slide): string | null {
  if (s.kind === 'film') return `/film/${s.film.id}`;
  return s.banner.linkUrl?.trim() || null;
}

function bannerLoop(s: Slide): { file: string; youtubeId: string | null } {
  if (s.kind !== 'banner') return { file: '', youtubeId: null };
  const url = s.banner.videoUrl?.trim() ?? '';
  if (!url) return { file: '', youtubeId: null };
  if (isDirectVideoFileUrl(url)) return { file: url, youtubeId: null };
  return { file: '', youtubeId: extractYoutubeVideoId(url) };
}

function useHeroCarousel(slides: Slide[]) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const safeLen = Math.max(1, slides.length);
  const slide = slides[index % safeLen] ?? slides[0];

  const bump = useCallback((dir: -1 | 1) => {
    setIndex((i) => (i + dir + safeLen) % safeLen);
    setReplayKey((k) => k + 1);
  }, [safeLen]);

  const goTo = useCallback((next: number) => {
    setIndex(((next % safeLen) + safeLen) % safeLen);
    setReplayKey((k) => k + 1);
  }, [safeLen]);

  const go = useCallback(
    (dir: -1 | 1) => {
      bump(dir);
    },
    [bump],
  );

  const slideMs = (slide?.seconds ?? DEFAULT_BANNER_SECONDS) * 1000;

  useEffect(() => {
    if (slides.length <= 1 || reduceMotion) return;
    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % slides.length);
      setReplayKey((k) => k + 1);
    }, slideMs);
    return () => window.clearTimeout(id);
  }, [index, slides.length, reduceMotion, slideMs]);

  return { index, slide, go, goTo, replayKey };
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

      <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-[24]">
        {/* La flecha anterior aparece al pasar por el borde izquierdo; la siguiente queda siempre visible. */}
        <div className="pointer-events-auto group/hero-prev absolute inset-y-0 left-0 hidden w-16 items-center justify-start px-1 sm:w-20 sm:px-3 md:flex md:w-24 md:px-5 lg:w-28">
          <button
            type="button"
            onClick={() => go(-1)}
            className={`${arrowBtn} opacity-0 transition-opacity group-hover/hero-prev:opacity-100`}
            aria-label={t('carouselPrevAria')}
          >
            <ChevronLeft size={24} strokeWidth={2.25} />
          </button>
        </div>

        <div className="absolute inset-y-0 right-0 flex items-center justify-end px-3 sm:px-3 md:px-5">
          <button
            type="button"
            onClick={() => go(1)}
            className={arrowBtn}
            aria-label={t('carouselNextAria')}
          >
            <ChevronRight size={24} strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </>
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
    <div data-hero-scroll className="pointer-events-none absolute inset-x-0 bottom-0 z-[26] flex justify-center pb-[max(9.5rem,env(safe-area-inset-bottom))] pt-6 md:pb-4 md:pt-8">
      <button
        type="button"
        onClick={scrollToCatalog}
        className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/22 bg-black/40 text-white/70 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-black/60 hover:text-white md:h-12 md:w-12"
        aria-label={t('scrollDownAria')}
      >
        <ChevronDown className="h-6 w-6 md:h-7 md:w-7" strokeWidth={2.25} aria-hidden />
      </button>
    </div>
  );
}

function HeroCinematic({ slides }: { slides: Slide[] }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();
  const { index, slide, go, goTo, replayKey } = useHeroCarousel(slides);
  const backdrop = slideBackdrop(slide);
  const loop = bannerLoop(slide);
  const title = slideTitle(slide);
  const synopsis = slideSynopsis(slide);
  const href = slideHref(slide);

  return (
    <section data-role="hero" className="group/banner relative w-full overflow-hidden">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={`${slideKey(slide)}:${replayKey}`}
            className="absolute inset-0 overflow-hidden bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : MOTION_HERO_CROSSFADE, ease: MOTION_EASE }}
          >
            <SafeImage
              src={backdrop.src}
              alt={t('backdropAlt', { title: backdrop.altTitle, year: formatFilmYear(backdrop.year) })}
              fill
              priority={index === 0}
              fetchPriority={index === 0 ? 'high' : 'low'}
              sizes="100vw"
              quality={90}
              className="object-cover"
              referrerPolicy="no-referrer"
            />
            {loop.file && !reduceMotion ? (
              <video
                className="absolute inset-0 h-full w-full object-cover"
                src={loop.file}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden
              />
            ) : null}
            {loop.youtubeId && !reduceMotion ? (
              <iframe
                title="Vídeo de fondo"
                src={`https://www.youtube-nocookie.com/embed/${loop.youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${loop.youtubeId}&playsinline=1&rel=0`}
                className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
                allow="autoplay; encrypted-media"
                tabIndex={-1}
              />
            ) : null}
          </m.div>
        </AnimatePresence>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.42) 46%, rgba(0, 0, 0, 0.12) 72%, transparent 100%)',
          }}
        />
        {/* Banda superior bajo el header. */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[21] h-28 md:h-36"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.22) 52%, transparent 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.18) 34%, transparent 62%)',
          }}
        />
      </div>

      <div
        data-hero-copy
        className={
          `pointer-events-none relative z-[25] flex min-h-[100dvh] w-full flex-col justify-end ${PAGE_SHELL} ` +
          `pb-28 pt-[9.5rem] max-[420px]:pt-[10rem] md:pb-24 md:pt-28 lg:pb-28`
        }
      >
        <h1 className="sr-only">{t('h1Sr')}</h1>
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={slideKey(slide)}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : MOTION_DURATION, ease: MOTION_EASE }}
            className="pointer-events-auto max-w-[min(100%,34rem)] pr-14 md:pr-0"
          >
            <div data-hero-text>
              {title ? (
                <h2
                  className="font-ui font-bold leading-[1.05] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]"
                  style={{ fontSize: 'clamp(1.6rem, 4.2vw, 3.1rem)' }}
                >
                  {title}
                </h2>
              ) : null}
              {synopsis ? (
                <p className="mt-3 line-clamp-3 font-sans text-sm leading-relaxed text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] md:text-[0.95rem]">
                  {synopsis}
                </p>
              ) : null}
              {href ? (
                /^https?:\/\//i.test(href) ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={`${CTA_SOLID} mt-5`}>
                    {t('readMore')}
                  </a>
                ) : (
                  <Link href={href} className={`${CTA_SOLID} mt-5`}>
                    {t('readMore')}
                  </Link>
                )
              ) : null}
            </div>
          </m.div>
        </AnimatePresence>
      </div>

      <HeroPrincipalNav slides={slides} index={index} go={go} />
      {slides.length > 1 ? (
        <div data-hero-dots className="absolute inset-x-0 bottom-20 z-[27] flex justify-center gap-2 md:bottom-24">
          {slides.map((item, i) => (
            <button
              key={slideKey(item)}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t('carouselStatus', { current: i + 1, total: slides.length })}
              aria-current={i === index ? 'true' : undefined}
              className={
                i === index
                  ? 'h-1.5 w-7 bg-brand-highlight'
                  : 'h-1.5 w-1.5 bg-white/55 hover:bg-white'
              }
            />
          ))}
        </div>
      ) : null}
      <HeroScrollCue />
    </section>
  );
}

export default function HeroByVersion({ slides }: { slides: Slide[] }) {
  const list = slides.length > 0 ? slides : [];
  if (list.length === 0) return null;
  return <HeroCinematic slides={list} />;
}
