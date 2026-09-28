'use client';

import Image from 'next/image';
import { ChevronDown, ChevronLeft, ChevronRight, Clapperboard, LayoutGrid } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
import { formatFilmYear } from '@/lib/filmYear';
import type { HeroSlide } from '@/lib/cms/films';
import { MOTION_DURATION, MOTION_EASE, MOTION_HERO_CROSSFADE } from '@/lib/motion';
import { extractYoutubeVideoId } from '@/lib/youtube';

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

function slideVideoUrl(slide: Slide | undefined): string | null {
  if (!slide) return null;
  if (slide.kind === 'banner') return slide.banner.videoUrl?.trim() || null;
  const direct = slide.film.videoUrl?.trim();
  if (direct) return direct;
  const youtubeId = slide.film.youtubeTrailerId?.trim();
  return youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : null;
}

function fileVideoUrl(slide: Slide | undefined): string | null {
  const url = slideVideoUrl(slide);
  if (!url || extractYoutubeVideoId(url)) return null;
  return url;
}

function HeroFileVideo({
  src,
  replayKey,
  loop,
  onEnded,
}: {
  src: string;
  replayKey: number;
  loop: boolean;
  onEnded: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    let errorTimer = 0;
    el.muted = true;
    el.loop = loop;

    const startFromBeginning = () => {
      if (cancelled) return;
      try {
        el.currentTime = 0;
      } catch {
        /* Aún no hay metadata. */
      }
      const play = el.play();
      if (play) play.catch(() => {});
    };

    const handleEnded = () => {
      if (!loop) onEndedRef.current();
    };
    const handleError = () => {
      if (loop) return;
      errorTimer = window.setTimeout(() => onEndedRef.current(), CAROUSEL_MS);
    };

    el.addEventListener('ended', handleEnded);
    el.addEventListener('error', handleError);
    if (el.readyState >= 1) startFromBeginning();
    else el.addEventListener('loadedmetadata', startFromBeginning, { once: true });

    return () => {
      cancelled = true;
      window.clearTimeout(errorTimer);
      el.removeEventListener('ended', handleEnded);
      el.removeEventListener('error', handleError);
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        /* El elemento ya se está desmontando. */
      }
    };
  }, [src, replayKey, loop]);

  return (
    <video
      key={`${src}:${replayKey}`}
      ref={ref}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      src={src}
      autoPlay
      muted
      loop={loop}
      playsInline
      preload="auto"
      aria-hidden
    />
  );
}

type YTPlayer = {
  destroy: () => void;
  mute: () => void;
  playVideo: () => void;
};
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady: (event: { target: YTPlayer }) => void;
        onError: () => void;
      };
    },
  ) => YTPlayer;
};

function HeroYoutube({
  videoId,
  title,
  replayKey,
}: {
  videoId: string;
  title: string;
  replayKey: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let destroyed = false;
    let player: YTPlayer | null = null;

    const mount = () => {
      const yt = (window as unknown as { YT?: YTNamespace }).YT;
      if (!yt?.Player || destroyed || !hostRef.current) return;
      player = new yt.Player(hostRef.current, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          loop: 1,
          playlist: videoId,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          disablekb: 1,
        },
        events: {
          onReady: (event) => {
            event.target.mute();
            event.target.playVideo();
          },
          onError: () => {
            if (!destroyed) setFailed(true);
          },
        },
      });
    };

    const w = window as unknown as { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void };
    if (w.YT?.Player) {
      mount();
    } else {
      const previous = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        previous?.();
        mount();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(script);
      }
    }

    return () => {
      destroyed = true;
      player?.destroy();
    };
  }, [videoId, replayKey]);

  if (failed) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        key={`${videoId}:${replayKey}`}
        ref={hostRef}
        title={title}
        className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}

function HeroBannerVideo({
  url,
  title,
  replayKey,
  loop,
  onEnded,
}: {
  url: string;
  title: string;
  replayKey: number;
  loop: boolean;
  onEnded: () => void;
}) {
  const youtubeId = extractYoutubeVideoId(url);
  if (youtubeId) {
    return <HeroYoutube videoId={youtubeId} title={title} replayKey={replayKey} />;
  }
  return <HeroFileVideo src={url} replayKey={replayKey} loop={loop} onEnded={onEnded} />;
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
  const [replayKey, setReplayKey] = useState(0);
  const safeLen = Math.max(1, slides.length);
  const slide = slides[index % safeLen] ?? slides[0];
  const videoDrivesSlide = Boolean(fileVideoUrl(slide));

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

  const advance = useCallback(() => {
    bump(1);
  }, [bump]);

  useEffect(() => {
    if (slides.length <= 1 || reduceMotion || videoDrivesSlide) return;
    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % slides.length);
      setReplayKey((k) => k + 1);
    }, CAROUSEL_MS);
    return () => window.clearTimeout(id);
  }, [index, slides.length, reduceMotion, videoDrivesSlide]);

  return { index, slide, go, goTo, advance, replayKey };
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
    'inline-flex items-center gap-2 rounded-full bg-[#F6F6F7] px-5 py-2.5 font-ui text-sm font-semibold text-brand-ink shadow-lg shadow-black/30 transition-colors duration-300 hover:bg-brand-highlight md:px-6 md:py-3';

  const secondary =
    'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 font-ui text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/18 md:px-6 md:py-3';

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
  const { index, slide, go, goTo, advance, replayKey } = useHeroCarousel(slides);
  const backdrop = slideBackdrop(slide);
  const videoUrl = slideVideoUrl(slide);
  const loopVideo = slides.length <= 1;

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
            {videoUrl && !reduceMotion ? (
              <HeroBannerVideo
                url={videoUrl}
                title={backdrop.altTitle}
                replayKey={replayKey}
                loop={loopVideo}
                onEnded={advance}
              />
            ) : (
              <Image
                src={backdrop.src}
                alt={t('backdropAlt', { title: backdrop.altTitle, year: formatFilmYear(backdrop.year) })}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? 'high' : 'low'}
                sizes="100vw"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            )}
          </m.div>
        </AnimatePresence>
        {/* Velado negro-azulado (más claro que #050505 + algo de azul). Opacidades medias: menos pesado que el original, sin desaparecer. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(33, 25, 21, 0.88) 0%, rgba(33, 25, 21, 0.42) 46%, rgba(33, 25, 21, 0.12) 72%, transparent 100%)',
          }}
        />
        {/* Banda superior bajo el header (misma familia cromática, un poco más suave que antes). */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[21] h-28 md:h-36"
          style={{
            background:
              'linear-gradient(to bottom, rgba(33, 25, 21, 0.72) 0%, rgba(33, 25, 21, 0.22) 52%, transparent 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(33, 25, 21, 0.55) 0%, rgba(33, 25, 21, 0.18) 34%, transparent 62%)',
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
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : MOTION_DURATION, ease: MOTION_EASE }}
            className={
              slides.length > 1 ? 'max-w-2xl md:ml-12 lg:ml-14' : 'max-w-2xl'
            }
          >
            <h1 className="sr-only">{t('h1Sr')}</h1>
            <div data-hero-text>
              <div className="mb-2 md:mb-3">
                {slide.kind === 'film' || slide.banner.year ? (
                  <span className="font-ui text-xs font-medium uppercase tracking-[0.22em] text-[#F6F6F7]/80 md:text-sm">
                    {formatFilmYear(backdrop.year)}
                  </span>
                ) : null}
              </div>

              {slides.length > 0 ? (
                <ul className="mb-4 flex max-w-3xl flex-col gap-2">
                  {slides.map((item, i) => {
                    const title = slideTitle(item);
                    if (!title) return null;
                    const active = i === index;
                    return (
                      <li key={slideKey(item)}>
                        <button
                          type="button"
                          onClick={() => goTo(i)}
                          className={
                            active
                              ? 'line-clamp-3 text-left font-serif font-medium leading-[0.92] tracking-tight text-[#F6F6F7] drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]'
                              : 'text-left font-ui text-sm font-medium uppercase tracking-[0.16em] text-[#F6F6F7]/75 transition-colors hover:text-brand-highlight'
                          }
                          style={active ? { fontSize: 'clamp(2.6rem, 6.4vw, 5.6rem)' } : undefined}
                          aria-current={active ? 'true' : undefined}
                        >
                          {title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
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
      {slides.length > 1 ? (
        <div className="absolute inset-x-0 bottom-20 z-[27] flex justify-center gap-2 md:bottom-24">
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
                  : 'h-1.5 w-1.5 bg-[#F6F6F7]/55 hover:bg-[#F6F6F7]'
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
