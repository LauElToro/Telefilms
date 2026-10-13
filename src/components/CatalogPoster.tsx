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
};

export default function CatalogPoster({
  film,
  headingLevel: Heading = 'h2',
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
}: Props) {
  const t = useTranslations('film');
  const tPage = useTranslations('pages.film');
  const year = formatFilmYear(film.year);
  const director = hasDisplayableFilmMeta(film.director) ? film.director.trim() : 'Alex Rivera';
  const cast = film.cast?.trim() || 'María Costa, Leo Duarte, Nina Vidal';

  return (
    <article className="group relative flex flex-col" data-role="film-card">
      <Heading
        className="flex items-end pb-2.5 font-serif text-base font-medium leading-snug text-white sm:text-lg lg:text-xl"
        style={{ minHeight: '4.15rem' }}
      >
        {film.title}
      </Heading>
      <div className="relative mt-3 aspect-[2/3] overflow-hidden border-t border-white/25 bg-black">
        <Image
          src={film.thumbnail}
          alt={t('posterAlt', {
            title: film.title,
            year,
            genres: film.genres.slice(0, 2).map(displayFilmGenre).join(' · '),
          })}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          referrerPolicy="no-referrer"
          unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-[#f6f6f7]/88 from-25% via-[#f6f6f7]/40 via-55% to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 md:p-5">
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
