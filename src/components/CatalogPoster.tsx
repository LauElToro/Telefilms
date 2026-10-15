'use client';

import Image from 'next/image';
import { Clapperboard } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Film } from '@/types';
import { displayFilmGenre } from '@/lib/filmGenresI18n';
import { formatFilmYear, hasDisplayableFilmMeta } from '@/lib/filmYear';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';
import { Link } from '@/i18n/navigation';

type Props = {
  film: Film;
  headingLevel?: 'h2' | 'h3';
  sizes?: string;
  /** Contenidos: título visible sobre el póster. Home: solo en el hover. */
  titleAbove?: boolean;
};

function metaLine(film: Film): string {
  const parts: string[] = [];
  const year = formatFilmYear(film.year);
  if (year) parts.push(year);
  if (hasDisplayableFilmMeta(film.duration)) parts.push(film.duration.trim());
  parts.push(...film.genres.slice(0, 2).map(displayFilmGenre));
  return parts.join(' · ');
}

export default function CatalogPoster({
  film,
  headingLevel: Heading = 'h2',
  titleAbove = false,
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
}: Props) {
  const t = useTranslations('film');
  const meta = metaLine(film);

  return (
    <article className="group relative flex flex-col" data-role="film-card">
      {titleAbove ? (
        <Heading
          className="flex items-end pb-3 font-ui text-[15px] font-semibold leading-snug text-white/90 sm:text-base"
          style={{ minHeight: '3.4rem' }}
        >
          <span className="line-clamp-2">{film.title}</span>
        </Heading>
      ) : null}
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-black shadow-xl shadow-black/40 ring-1 ring-white/10 md:rounded-xl">
        <Image
          src={film.thumbnail}
          alt={t('posterAlt', {
            title: film.title,
            year: formatFilmYear(film.year),
            genres: film.genres.slice(0, 2).map(displayFilmGenre).join(' · '),
          })}
          fill
          sizes={sizes}
          quality={90}
          className="object-cover text-transparent transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          referrerPolicy="no-referrer"
          unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
        />
        <div data-poster-overlay className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
          <div className="absolute inset-0 bg-linear-to-t from-black/95 from-15% via-black/60 via-50% to-black/10" />
          <div className="relative flex h-full flex-col justify-end gap-2.5 p-4 md:p-5">
            {titleAbove ? null : (
              <Heading className="font-ui text-base font-bold leading-tight text-white lg:text-lg">
                <span className="line-clamp-3">{film.title}</span>
              </Heading>
            )}
            {meta ? <p className="font-sans text-[13px] leading-snug text-white/80">{meta}</p> : null}
            <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-3 py-1.5 font-sans text-[10px] font-normal uppercase tracking-[0.14em] text-white">
              <Clapperboard className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
              {t('viewSheet')}
            </span>
          </div>
        </div>
      </div>
      {titleAbove ? null : (
        <p aria-hidden className="mt-2.5 hidden font-ui text-sm font-semibold leading-snug text-white [@media(hover:none)]:block">
          <span className="line-clamp-2">{film.title}</span>
        </p>
      )}
      <Link
        href={`/film/${film.id}`}
        className="absolute inset-0 z-[1] rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-highlight md:rounded-xl"
        aria-label={t('enterDetailAria', { title: film.title })}
      >
        <span className="sr-only">{t('viewSheet')}</span>
      </Link>
    </article>
  );
}
