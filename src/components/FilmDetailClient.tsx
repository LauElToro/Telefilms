'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  film: Film;
  footer: ReactNode;
};

export default function FilmDetailClient({ film, footer }: Props) {
  const t = useTranslations('pages.film');
  const tFilm = useTranslations('film');
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const backClass = isV3
    ? 'text-sm font-medium text-white/90 hover:text-white'
    : 'text-sm font-medium text-white/85 hover:text-white';

  const muted = isV3 ? 'text-stone-600' : 'text-white/75';
  const label = isV3
    ? 'text-xs font-semibold uppercase tracking-wider text-blue-900'
    : 'text-xs font-semibold uppercase tracking-wider text-brand-blue';

  const card = isV3
    ? 'rounded-lg border border-stone-200 bg-white/95 p-5 shadow-sm md:p-6'
    : isV2
      ? 'rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md md:p-6'
      : 'rounded-xl border border-white/12 bg-white/[0.07] p-5 backdrop-blur-sm md:p-6';

  const chip = isV3
    ? 'rounded-full border border-stone-300/80 bg-white/90 px-3 py-1 text-xs font-medium text-stone-800'
    : isV2
      ? 'rounded-full border border-cyan-200/25 bg-[#040b14]/70 px-3 py-1 text-xs font-medium text-cyan-50'
      : 'rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white';

  const stars = film.avgRating ?? 4.8;
  const filledStars = Math.min(5, Math.round(stars));

  const heroOverlay = isV3
    ? 'bg-linear-to-b from-stone-900/55 via-stone-100/75 to-stone-100'
    : isV2
      ? 'bg-linear-to-b from-[#040b14]/70 via-[#0096ff]/55 to-[#0078c8]/90'
      : 'bg-linear-to-b from-black/80 via-black/45 to-[#050505]';

  const heroSideFade =
    !isV3 && !isV2
      ? 'bg-linear-to-r from-black/75 via-black/35 to-transparent'
      : isV2
        ? 'bg-linear-to-r from-[#040b14]/50 via-transparent to-transparent'
        : 'bg-linear-to-r from-stone-900/40 via-transparent to-transparent';

  const titleClass = isV3
    ? 'text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl md:text-5xl lg:text-[2.75rem] lg:leading-tight'
    : 'text-3xl font-bold tracking-tight text-white drop-shadow-md sm:text-4xl md:text-5xl lg:text-[2.75rem] lg:leading-tight';

  const metaLine = isV3 ? 'text-stone-800' : 'text-white/90';

  const sectionHeading = isV3
    ? 'text-lg font-bold text-stone-900 md:text-xl'
    : 'text-lg font-bold text-white md:text-xl';

  const trailerHeroTitle = isV3
    ? 'text-2xl font-bold tracking-tight text-stone-900 md:text-3xl'
    : 'text-2xl font-bold tracking-tight text-white drop-shadow-sm md:text-3xl';

  const trailerFrame = isV3
    ? 'rounded-2xl border border-stone-200/90 bg-stone-900/5 shadow-[0_24px_64px_-20px_rgba(15,23,42,0.2)] ring-1 ring-stone-200/80'
    : isV2
      ? 'rounded-2xl border border-white/20 bg-black/25 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.55)] ring-1 ring-white/15'
      : 'rounded-2xl border border-white/15 bg-black/40 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.65)] ring-1 ring-white/10';

  const ratingBlock = (
    <div className={card}>
      <p className={label}>{t('ratingLabel')}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={24}
              className={
                i < filledStars
                  ? 'fill-yellow-400 text-yellow-400'
                  : `fill-none ${isV3 ? 'text-stone-300' : 'text-white/25'}`
              }
              strokeWidth={1.5}
            />
          ))}
        </div>
        <span className={`text-2xl font-semibold tabular-nums ${isV3 ? 'text-stone-900' : ''}`}>
          {stars.toFixed(1)}
        </span>
        <span className={`text-sm ${muted}`}>({film.rating})</span>
      </div>
    </div>
  );

  const infoBlock = (
    <dl className={`space-y-5 ${card}`}>
      <div>
        <dt className={label}>{t('genreLabel')}</dt>
        <dd className={`mt-2 text-base leading-snug ${isV3 ? 'text-stone-800' : 'text-white/95'}`}>
          {film.genres.join(' · ')}
        </dd>
      </div>
      <div>
        <dt className={label}>{t('durationLabel')}</dt>
        <dd className={`mt-2 text-base ${isV3 ? 'text-stone-800' : 'text-white/95'}`}>
          {film.duration}
        </dd>
      </div>
      <div>
        <dt className={label}>{t('directorLabel')}</dt>
        <dd className={`mt-2 text-base ${isV3 ? 'text-stone-800' : 'text-white/95'}`}>
          {film.director}
        </dd>
      </div>
    </dl>
  );

  const trailerBlock = film.youtubeTrailerId ? (
    <div className={`aspect-video w-full overflow-hidden ${trailerFrame}`}>
      <iframe
        title={film.title}
        src={`https://www.youtube-nocookie.com/embed/${film.youtubeTrailerId}?rel=0`}
        className="h-full w-full min-h-[200px]"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  ) : (
    <p className={`text-sm ${muted}`}>{t('noTrailer')}</p>
  );

  return (
    <InnerLayout footer={footer}>
      <main className="overflow-x-hidden">
        {/* Cabecera a todo el ancho: backdrop + título (ocupa el “punto muerto” lateral) */}
        <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen">
          <div className="relative min-h-[220px] w-full sm:min-h-[280px] lg:min-h-[320px] lg:max-h-[min(48vh,520px)]">
            <Image
              src={film.backdrop}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="100vw"
              referrerPolicy="no-referrer"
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
              <p className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium md:text-base ${metaLine}`}>
                <span>{film.year}</span>
                <span className={isV3 ? 'text-stone-500' : 'text-white/45'} aria-hidden>
                  ·
                </span>
                <span>{film.duration}</span>
                <span className={isV3 ? 'text-stone-500' : 'text-white/45'} aria-hidden>
                  ·
                </span>
                <span>{film.rating}</span>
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

        {/* Cuerpo: póster a la izquierda; arriba vídeo (protagonista) + ficha; sinopsis abajo */}
        <div
          className={`${PAGE_SHELL} py-10 md:py-14 ${
            isV3 ? 'bg-stone-100' : ''
          }`}
        >
          <div className="grid gap-10 md:gap-12 lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:gap-y-10 xl:gap-x-10 xl:gap-y-12">
            <aside className="order-2 mx-auto w-full max-w-[300px] lg:sticky lg:top-28 lg:order-none lg:col-span-3 lg:mx-0 lg:max-w-none">
              <div
                className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl shadow-2xl ring-1 ${
                  isV3 ? 'ring-stone-200' : 'ring-white/15'
                }`}
              >
                <Image
                  src={film.thumbnail}
                  alt={tFilm('posterAlt', {
                    title: film.title,
                    year: film.year,
                    genres: film.genres.slice(0, 2).join(' · '),
                  })}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1280px) 300px, 18vw"
                  referrerPolicy="no-referrer"
                />
              </div>
            </aside>

            <div className="order-1 min-w-0 space-y-12 lg:col-span-9">
              <section aria-labelledby="film-trailer-heading">
                <div className="flex flex-col gap-10 xl:flex-row xl:items-start xl:gap-12 2xl:gap-14">
                  <div className="min-w-0 flex-1 xl:max-w-none">
                    <h2 id="film-trailer-heading" className={trailerHeroTitle}>
                      {t('trailerTitle')}
                    </h2>
                    <p className={`mt-2 text-sm md:text-base ${muted}`}>{t('trailerLead')}</p>
                    <div className="mt-5">{trailerBlock}</div>
                  </div>
                  <div className="flex w-full shrink-0 flex-col gap-6 sm:flex-row sm:gap-6 xl:w-[min(100%,300px)] xl:flex-col xl:gap-6 2xl:w-[320px]">
                    {ratingBlock}
                    {infoBlock}
                  </div>
                </div>
              </section>

              <section
                className={`border-t pt-10 md:pt-12 ${
                  isV3 ? 'border-stone-200' : 'border-white/10'
                }`}
              >
                <h2 className={sectionHeading}>{t('synopsisTitle')}</h2>
                <p
                  className={`mt-4 max-w-none text-base leading-relaxed md:text-lg ${muted} ${
                    isV3 ? '' : 'text-white/85'
                  }`}
                >
                  {film.description}
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
