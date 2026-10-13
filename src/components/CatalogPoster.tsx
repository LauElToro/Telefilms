'use client';

import Image from 'next/image';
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

export default function CatalogPoster({
  film,
  headingLevel: Heading = 'h2',
  titleAbove = false,
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
}: Props) {
  const t = useTranslations('film');
  const tPage = useTranslations('pages.film');
  const year = formatFilmYear(film.year);
  const director = hasDisplayableFilmMeta(film.director) ? film.director.trim() : 'Alex Rivera';
  const cast = film.cast?.trim() || 'María Costa, Leo Duarte, Nina Vidal';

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
      <div className="relative aspect-[2/3] overflow-hidden bg-black">
        <Image
          src={film.thumbnail}
          alt={t('posterAlt', {
            title: film.title,
            year,
            genres: film.genres.slice(0, 2).map(displayFilmGenre).join(' · '),
          })}
          fill
          sizes={sizes}
          quality={90}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          referrerPolicy="no-referrer"
          unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-[#f6f6f7]/70 from-10% via-[#f6f6f7]/25 via-45% to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 md:p-5">
          {titleAbove ? null : (
            <Heading className="mb-3 font-ui text-base font-bold leading-tight text-black lg:text-lg">
              <span className="line-clamp-2">{film.title}</span>
            </Heading>
          )}
          <dl className="space-y-3 font-sans text-sm leading-snug text-black">
            {year ? (
              <div>
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a4a8a7]">{tPage('yearLabel')}</dt>
                <dd className="mt-0.5">{year}</dd>
              </div>
            ) : null}
            {director ? (
              <div>
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a4a8a7]">{tPage('directorLabel')}</dt>
                <dd className="mt-0.5">{director}</dd>
              </div>
            ) : null}
            {cast ? (
              <div>
                <dt className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a4a8a7]">{tPage('castTitle')}</dt>
                <dd className="mt-0.5 line-clamp-3">{cast}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
      {titleAbove ? null : (
        <p aria-hidden className="mt-2.5 hidden font-ui text-sm font-semibold leading-snug text-white [@media(hover:none)]:block">
          <span className="line-clamp-2">{film.title}</span>
        </p>
      )}
      <Link
        href={`/film/${film.id}`}
        className="absolute inset-0 z-[1] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-highlight"
        aria-label={t('enterDetailAria', { title: film.title })}
      >
        <span className="sr-only">{t('viewSheet')}</span>
      </Link>
    </article>
  );
}
