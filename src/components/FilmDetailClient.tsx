'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import { extractYoutubeVideoId, isLikelyYoutubeUrl } from '@/lib/youtube';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { BACK_LINK, EYEBROW } from '@/components/publicUi';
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

  if (youtubeId) {
    const id = encodeURIComponent(youtubeId);
    const src =
      `https://www.youtube-nocookie.com/embed/${id}` +
      '?autoplay=1&mute=1&loop=1&playlist=' +
      id +
      '&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1';
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <iframe
          title={film.title}
          src={src}
          className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
          allow="autoplay; encrypted-media"
          tabIndex={-1}
        />
      </div>
    );
  }

  return null;
}

export default function FilmDetailClient({ film, footer }: Props) {
  const t = useTranslations('pages.film');
  const tFilm = useTranslations('film');
  const year = formatFilmYear(film.year);
  const names = castNames(film.cast);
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
    facts.push({ label: t('genreLabel'), value: film.genres.join(' · ') });
  }
  if (hasDisplayableFilmMeta(film.rating)) {
    facts.push({ label: t('ratingLabel'), value: film.rating.trim() });
  }

  return (
    <InnerLayout footer={footer}>
      <main className="overflow-x-hidden">
        <div data-role="film-hero" className="relative min-h-[78vh] w-full bg-black">
          <Image
            src={film.backdrop || film.thumbnail}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
            referrerPolicy="no-referrer"
            unoptimized={shouldUnoptimizeRemoteImage(film.backdrop || film.thumbnail)}
          />
          <div className="absolute inset-x-0 top-0 h-[68%] overflow-hidden">
            <MutedBanner film={film} />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-brand-ink via-brand-ink/25 to-black/30" />
          <div className={`${PAGE_SHELL} relative z-10 flex min-h-[78vh] flex-col justify-end pb-12 pt-32 md:pb-16`}>
            <Link href="/browse" className={`mb-6 ${BACK_LINK}`}>
              ← {t('back')}
            </Link>
            <h1 className="max-w-[16ch] text-balance font-serif font-medium leading-[0.92] tracking-tight text-[#F6F6F7] [font-size:clamp(2.8rem,7vw,6rem)]">
              {film.title}
            </h1>
            {film.subtitle ? (
              <p className="mt-4 max-w-2xl font-ui text-lg text-[#F6F6F7]/75">{film.subtitle}</p>
            ) : null}
            {youtubeWatchUrl ? (
              <a
                href={youtubeWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-fit font-ui text-xs font-semibold uppercase tracking-[0.18em] text-brand-highlight underline-offset-4 hover:underline"
              >
                {t('trailerYoutubeLink')}
              </a>
            ) : null}
          </div>
        </div>

        <div className={`${PAGE_SHELL} py-14 md:py-20`}>
          <section aria-labelledby="film-sheet-heading">
            <h2 id="film-sheet-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em] text-[#F6F6F7]">
              {t('sheetTitle')}
            </h2>
            <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
              <div className="relative mx-auto aspect-[2/3] w-full max-w-[280px] overflow-hidden bg-black lg:col-span-4 lg:mx-0">
                <Image
                  src={film.thumbnail}
                  alt={tFilm('posterAlt', {
                    title: film.title,
                    year,
                    genres: film.genres.slice(0, 2).join(' · '),
                  })}
                  fill
                  className="object-cover"
                  sizes="280px"
                  referrerPolicy="no-referrer"
                  unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
                />
              </div>
              <div className="lg:col-span-8">
                {film.description.trim() ? (
                  <p className="max-w-3xl text-base leading-[1.85] text-[#F6F6F7]/78 md:text-lg">
                    {film.description.trim()}
                  </p>
                ) : null}
                <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                  {facts.map((fact) => (
                    <div key={fact.label} className="border-t border-white/10 pt-3">
                      <dt className={EYEBROW}>{fact.label}</dt>
                      <dd className="mt-2 text-base text-[#F6F6F7]">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {names.length > 0 ? (
            <section className="mt-16 border-t border-white/10 pt-12 md:mt-20" aria-labelledby="film-cast-heading">
              <h2 id="film-cast-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em] text-[#F6F6F7]">
                {t('castTitle')}
              </h2>
              <ul className="mt-8 flex gap-6 overflow-x-auto pb-2">
                {names.map((name) => (
                  <li key={name} className="w-28 shrink-0 text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/10 font-serif text-2xl text-[#F6F6F7]">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <p className="mt-3 text-sm leading-snug text-[#F6F6F7]/85">{name}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {film.gallery && film.gallery.length > 0 ? (
            <section className="mt-16 border-t border-white/10 pt-12 md:mt-20" aria-labelledby="film-gallery-heading">
              <h2 id="film-gallery-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em] text-[#F6F6F7]">
                {t('galleryTitle')}
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
                {film.gallery.map((src) => (
                  <div key={src} className="relative aspect-video overflow-hidden bg-black">
                    <Image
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
