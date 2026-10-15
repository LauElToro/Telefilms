'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import SafeImage from '@/components/SafeImage';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import { extractYoutubeVideoId, isLikelyYoutubeUrl } from '@/lib/youtube';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { BACK_LINK, EYEBROW } from '@/components/publicUi';
import { displayFilmGenre } from '@/lib/filmGenresI18n';
import { formatFilmYear, hasDisplayableFilmMeta } from '@/lib/filmYear';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

type Props = {
  film: Film;
  footer: ReactNode;
};

function castNames(cast: string | undefined): string[] {
  return (cast ?? '')
    .split(/[,;\n]/)
    .map((name) => name.trim())
    .filter(Boolean);
}

type YTPlayer = { destroy: () => void };
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      playerVars: Record<string, string | number>;
      events: { onError: () => void };
    },
  ) => YTPlayer;
};

function youtubeIdOf(film: Film): string | null {
  return (
    film.youtubeTrailerId ??
    (film.videoUrl && isLikelyYoutubeUrl(film.videoUrl) ? extractYoutubeVideoId(film.videoUrl) : null)
  );
}

function exampleStills(film: Film): string[] {
  const urls = [film.backdrop, film.thumbnail, ...(film.gallery ?? [])].map((src) => src?.trim()).filter(Boolean) as string[];
  const id = youtubeIdOf(film);
  if (id) urls.push(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  return [...new Set(urls)].slice(0, 6);
}

function MutedYoutube({ videoId }: { videoId: string }) {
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
        events: { onError: () => setFailed(true) },
      });
    };

    const w = window as unknown as { onYouTubeIframeAPIReady?: () => void; YT?: YTNamespace };
    if (w.YT?.Player) {
      mount();
    } else {
      const prev = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        prev?.();
        mount();
      };
      if (!document.getElementById('yt-iframe-api')) {
        const script = document.createElement('script');
        script.id = 'yt-iframe-api';
        script.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(script);
      }
    }

    return () => {
      destroyed = true;
      try {
        player?.destroy();
      } catch {
        /* El iframe ya se fue. */
      }
    };
  }, [videoId]);

  if (failed) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        ref={hostRef}
        className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}

function MutedBanner({ film }: { film: Film }) {
  const file =
    film.videoUrl && !isLikelyYoutubeUrl(film.videoUrl) ? film.videoUrl.trim() : '';
  const youtubeId =
    film.youtubeTrailerId ??
    (film.videoUrl && isLikelyYoutubeUrl(film.videoUrl)
      ? extractYoutubeVideoId(film.videoUrl)
      : null);

  if (file) {
    return (
      <video
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        src={file}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
      />
    );
  }

  if (youtubeId) return <MutedYoutube videoId={youtubeId} />;

  return null;
}

export default function FilmDetailClient({ film, footer }: Props) {
  const t = useTranslations('pages.film');
  const tFilm = useTranslations('film');
  const year = formatFilmYear(film.year);
  const names = castNames(film.cast);
  const castList = names.length > 0 ? names : ['Alex Rivera', 'María Costa', 'Leo Duarte', 'Nina Vidal'];
  const stills = exampleStills(film);
  const youtubeWatchUrl =
    film.videoUrl && isLikelyYoutubeUrl(film.videoUrl)
      ? film.videoUrl.trim()
      : film.youtubeTrailerId
        ? `https://www.youtube.com/watch?v=${film.youtubeTrailerId}`
        : null;

  const facts: { label: string; value: string }[] = [];
  if (year) facts.push({ label: t('yearLabel'), value: year });
  if (hasDisplayableFilmMeta(film.director)) {
    facts.push({ label: t('directorLabel'), value: film.director.trim() });
  }
  if (hasDisplayableFilmMeta(film.duration)) {
    facts.push({ label: t('durationLabel'), value: film.duration.trim() });
  }
  if (film.genres.length > 0) {
    facts.push({ label: t('genreLabel'), value: film.genres.map(displayFilmGenre).join(' · ') });
  }
  if (hasDisplayableFilmMeta(film.rating)) {
    facts.push({ label: t('ratingLabel'), value: film.rating.trim() });
  }

  return (
    <InnerLayout footer={footer}>
      <main className="overflow-x-hidden">
        <div data-role="film-hero" className="relative min-h-[78vh] w-full bg-black">
          <SafeImage
            src={film.backdrop || film.thumbnail}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
            quality={90}
            referrerPolicy="no-referrer"
            unoptimized={shouldUnoptimizeRemoteImage(film.backdrop || film.thumbnail)}
          />
          <MutedBanner film={film} />
          <div className="absolute inset-0 bg-linear-to-t from-brand-ink via-brand-ink/25 to-black/30" />
          <div className={`${PAGE_SHELL} relative z-10 flex min-h-[78vh] flex-col justify-end pb-12 pt-32 md:pb-16`}>
            <Link href="/browse" className={`mb-6 ${BACK_LINK}`}>
              ← {t('back')}
            </Link>
            <h1 className="max-w-full text-balance font-ui font-bold leading-[1.04] tracking-tight text-white [font-size:clamp(2.05rem,9vw,6rem)] sm:max-w-[18ch]">
              {film.title}
            </h1>
            {film.subtitle ? (
              <p className="mt-4 max-w-2xl font-sans text-lg leading-relaxed text-white/75">{film.subtitle}</p>
            ) : null}
            {youtubeWatchUrl ? (
              <a
                href={youtubeWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-fit font-sans text-xs font-normal uppercase tracking-[0.18em] text-brand-highlight underline-offset-4 hover:underline"
              >
                {t('trailerYoutubeLink')}
              </a>
            ) : null}
          </div>
        </div>

        <div className={`${PAGE_SHELL} py-14 md:py-20`}>
          <section aria-labelledby="film-sheet-heading">
            <h2 id="film-sheet-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em] text-white">
              {t('sheetTitle')}
            </h2>
            <div className="mt-8 grid items-start gap-10 md:grid-cols-2 lg:grid-cols-12">
              <div className="relative mx-auto aspect-[2/3] w-full max-w-[280px] overflow-hidden bg-black md:mx-0 lg:col-span-4">
                <SafeImage
                  src={film.thumbnail}
                  alt={tFilm('posterAlt', {
                    title: film.title,
                    year,
                    genres: film.genres.slice(0, 2).map(displayFilmGenre).join(' · '),
                  })}
                  fill
                  className="object-cover"
                  sizes="280px"
                  quality={90}
                  referrerPolicy="no-referrer"
                  unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
                />
              </div>
              <div className="lg:col-span-8">
                {film.description.trim() ? (
                  <p className="max-w-3xl text-base leading-[1.85] text-white/78 md:text-lg">
                    {film.description.trim()}
                  </p>
                ) : null}
                <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                  {facts.map((fact) => (
                    <div key={fact.label} className="border-t border-white/10 pt-3">
                      <dt className={EYEBROW}>{fact.label}</dt>
                      <dd className="mt-2 text-base text-white">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          <section className="mt-16 border-t border-white/10 pt-12 md:mt-20" aria-labelledby="film-cast-heading">
            <h2 id="film-cast-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em] text-white">
              {t('castTitle')}
            </h2>
            <ul className="mt-8 flex gap-6 overflow-x-auto pb-2">
              {castList.map((name, index) => {
                const photo = stills[index % Math.max(stills.length, 1)];
                return (
                  <li key={name} className="w-28 shrink-0 text-center">
                    <div
                      className="relative mx-auto overflow-hidden rounded-full bg-white/10"
                      style={{ width: 96, height: 96 }}
                    >
                      {photo ? (
                        <SafeImage
                          src={photo}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="96px"
                          unoptimized={shouldUnoptimizeRemoteImage(photo)}
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center font-ui text-2xl">{name.charAt(0)}</span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-snug text-white/85">{name}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          {stills.length > 0 ? (
            <section className="mt-16 border-t border-white/10 pt-12 md:mt-20" aria-labelledby="film-gallery-heading">
              <h2 id="film-gallery-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em] text-white">
                {t('galleryTitle')}
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
                {stills.map((src, index) => (
                  <div key={`${src}-${index}`} className="relative aspect-video overflow-hidden bg-black">
                    <SafeImage
                      src={src}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 33vw"
                      unoptimized={shouldUnoptimizeRemoteImage(src)}
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </InnerLayout>
  );
}
