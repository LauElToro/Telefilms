'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import { extractYoutubeVideoId, isLikelyYoutubeUrl } from '@/lib/youtube';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { formatFilmYear, hasDisplayableFilmMeta } from '@/lib/filmYear';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

type Props = {
  film: Film;
  footer: ReactNode;
};

export default function FilmDetailClient({ film, footer }: Props) {
  const t = useTranslations('pages.film');
  const tFilm = useTranslations('film');

  const backClass = 'text-sm font-medium text-white/85 hover:text-white';
  const muted = 'text-white/75';
  const label = 'text-xs font-semibold uppercase tracking-wider text-brand-blue';
  const card =
    'rounded-xl border border-white/12 bg-white/[0.07] p-5 backdrop-blur-sm md:p-6';
  const chip =
    'rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white';

  const heroOverlay = 'bg-linear-to-b from-black/80 via-black/45 to-[#050505]';
  const heroSideFade = 'bg-linear-to-r from-black/75 via-black/35 to-transparent';

  const titleClass =
    'text-2xl font-bold leading-snug tracking-tight text-white drop-shadow-md sm:text-3xl md:text-4xl lg:text-[2.5rem]';

  const metaLine = 'text-white/90';

  const sectionHeading = 'text-lg font-bold text-white md:text-xl';

  const sectionBody =
    'text-base leading-relaxed md:text-lg text-white/85';

  const trailerFrame =
    'rounded-2xl border border-white/15 bg-black/40 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.65)] ring-1 ring-white/10';

  const showRating = hasDisplayableFilmMeta(film.rating);
  const showDuration = hasDisplayableFilmMeta(film.duration);

  const posterMetaBlock = (
    <dl className={`space-y-5 ${card}`}>
      <div>
        <dt className={label}>{t('genreLabel')}</dt>
        <dd className="mt-2 text-base leading-snug text-white/95">
          {film.genres.join(' · ')}
        </dd>
      </div>
      {showDuration ? (
        <div>
          <dt className={label}>{t('durationLabel')}</dt>
          <dd className="mt-2 text-base text-white/95">{(film.duration ?? '').trim()}</dd>
        </div>
      ) : null}
      <div>
        <dt className={label}>{t('directorLabel')}</dt>
        <dd className="mt-2 text-base text-white/95">{film.director}</dd>
      </div>
    </dl>
  );

  const castAsideBlock = film.cast?.trim() ? (
    <section className={card}>
      <h2 className="text-base font-bold text-white">{t('castTitle')}</h2>
      <p className={`mt-3 text-sm leading-relaxed ${muted} text-white/85`}>{film.cast.trim()}</p>
    </section>
  ) : null;

  const trailerMetaExtras = showRating ? (
    <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/10 pt-4 text-sm md:text-base">
      <div>
        <dt className={label}>{t('ratingLabel')}</dt>
        <dd className="mt-1.5 text-white/95">{(film.rating ?? '').trim()}</dd>
      </div>
    </dl>
  ) : null;

  const youtubeEmbedId =
    film.youtubeTrailerId ??
    (film.videoUrl && isLikelyYoutubeUrl(film.videoUrl)
      ? extractYoutubeVideoId(film.videoUrl)
      : null);
  const rawVideoFileUrl =
    film.videoUrl && !isLikelyYoutubeUrl(film.videoUrl) ? film.videoUrl : null;
  const youtubeWatchUrl =
    film.videoUrl && isLikelyYoutubeUrl(film.videoUrl)
      ? film.videoUrl.trim()
      : film.youtubeTrailerId
        ? `https://www.youtube.com/watch?v=${film.youtubeTrailerId}`
        : null;

  const trailerBlock = rawVideoFileUrl ? (
    <div className={`aspect-video w-full overflow-hidden ${trailerFrame}`}>
      <video
        className="h-full w-full min-h-[200px] bg-black object-contain"
        controls
        playsInline
        preload="metadata"
        src={rawVideoFileUrl}
      >
        <track kind="captions" />
      </video>
    </div>
  ) : youtubeEmbedId ? (
    <div className="space-y-3">
      <div className={`aspect-video w-full overflow-hidden ${trailerFrame}`}>
        <iframe
          title={film.title}
          src={`https://www.youtube-nocookie.com/embed/${youtubeEmbedId}?rel=0`}
          className="h-full w-full min-h-[200px]"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      {youtubeWatchUrl ? (
        <p className={`mt-1 ${sectionBody}`}>
          <a
            href={youtubeWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-blue underline-offset-2 hover:underline"
          >
            {t('trailerYoutubeLink')}
          </a>
        </p>
      ) : null}
    </div>
  ) : (
    <p className={sectionBody}>{t('noTrailer')}</p>
  );

  return (
    <InnerLayout footer={footer}>
      <main className="overflow-x-hidden">
        <div
          data-role="film-hero"
          className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen"
        >
          <div className="relative min-h-[220px] w-full sm:min-h-[280px] lg:min-h-[320px] lg:max-h-[min(48vh,520px)]">
            <Image
              src={film.backdrop}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="100vw"
              referrerPolicy="no-referrer"
              unoptimized={shouldUnoptimizeRemoteImage(film.backdrop)}
            />
            <div className={`absolute inset-0 ${heroOverlay}`} aria-hidden />
            <div
              className={`pointer-events-none absolute inset-0 ${heroSideFade}`}
              aria-hidden
            />

            <div
              className={`${PAGE_SHELL} relative z-10 flex min-h-[220px] flex-col justify-end pb-8 pt-28 sm:min-h-[280px] sm:pb-10 sm:pt-32 lg:min-h-[320px] lg:pb-14 lg:pt-36`}
            >
              <Link href="/browse" className={`mb-4 inline-flex w-fit ${backClass}`}>
                ← {t('back')}
              </Link>
              <h1 className={titleClass}>{film.title}</h1>
              {film.subtitle ? (
                <p className={`mt-2 max-w-3xl text-lg text-white/85 md:text-xl`}>{film.subtitle}</p>
              ) : null}
              <p className={`mt-3 text-sm font-medium md:text-base ${metaLine}`}>
                {formatFilmYear(film.year)}
              </p>
              <div className="mt-4 flex max-w-3xl flex-wrap gap-2">
                {film.genres.map((g) => (
                  <span key={g} className={chip}>
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className={`${PAGE_SHELL} py-10 md:py-14`}>
          <div className="grid gap-10 md:gap-12 lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:gap-y-10 xl:gap-x-10 xl:gap-y-12">
            <aside className="order-1 mx-auto w-full max-w-[300px] space-y-6 lg:sticky lg:top-28 lg:col-span-3 lg:mx-0 lg:max-w-none">
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-950 shadow-2xl ring-1 ring-white/15">
                <Image
                  src={film.thumbnail}
                  alt={tFilm('posterAlt', {
                    title: film.title,
                    year: formatFilmYear(film.year),
                    genres: film.genres.slice(0, 2).join(' · '),
                  })}
                  fill
                  className="object-contain"
                  sizes="(max-width: 1280px) 300px, 18vw"
                  referrerPolicy="no-referrer"
                  unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
                />
              </div>
              {posterMetaBlock}
              {castAsideBlock}
            </aside>

            <div className="order-2 min-w-0 space-y-12 lg:col-span-9">
              <section>
                <h2 className={sectionHeading}>{t('synopsisTitle')}</h2>
                <p className={`mt-4 max-w-none ${sectionBody}`}>{film.description}</p>
              </section>

              {film.gallery && film.gallery.length > 0 ? (
                <section className="border-t border-white/10 pt-10 md:pt-12">
                  <h2 className={sectionHeading}>{t('galleryTitle')}</h2>
                  <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                    {film.gallery.map((src) => (
                      <div key={src} className="relative aspect-video overflow-hidden rounded-xl bg-black/40">
                        <Image
                          src={src}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 25vw"
                          unoptimized={shouldUnoptimizeRemoteImage(src)}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <section className="border-t border-white/10 pt-10 md:pt-12" aria-labelledby="film-trailer-heading">
                <h2 id="film-trailer-heading" className={sectionHeading}>
                  {t('trailerTitle')}
                </h2>
                {trailerMetaExtras}
                <div className="mt-5 w-full">{trailerBlock}</div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
