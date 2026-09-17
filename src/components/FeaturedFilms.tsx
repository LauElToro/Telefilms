'use client';

import Image from 'next/image';
import { Clapperboard } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import SectionReveal from '@/components/SectionReveal';
import type { Film } from '@/types';
import { formatFilmYear, hasDisplayableFilmMeta } from '@/lib/filmYear';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

type Props = {
  films: Film[];
  anchorId?: string;
};

function featuredMeta(film: Film): string {
  const parts: string[] = [];
  const year = formatFilmYear(film.year);
  if (year) parts.push(year);
  if (hasDisplayableFilmMeta(film.director)) parts.push(film.director.trim());
  if (hasDisplayableFilmMeta(film.duration)) parts.push(film.duration.trim());
  const genres = film.genres.slice(0, 2).join(' · ');
  if (genres) parts.push(genres);
  return parts.join('  ·  ');
}

function FeaturedSplit({ film, imageOnLeft, eyebrow }: { film: Film; imageOnLeft: boolean; eyebrow?: string }) {
  const t = useTranslations('pages.home');
  const tFilm = useTranslations('film');
  const still = film.backdrop || film.thumbnail;
  const meta = featuredMeta(film);

  const image = (
    <Link
      href={`/film/${film.id}`}
      className={`group/still relative block h-full min-h-[18rem] overflow-hidden sm:min-h-[22rem] ${
        imageOnLeft ? 'md:order-1' : 'md:order-2'
      }`}
      aria-label={tFilm('enterDetailAria', { title: film.title })}
    >
      <Image
        src={still}
        alt={t('featuredImageAlt', { title: film.title, year: formatFilmYear(film.year) })}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition-[transform,filter] duration-700 ease-out group-hover/still:scale-[1.045] group-hover/still:brightness-110 motion-reduce:transition-none motion-reduce:group-hover/still:scale-100"
        referrerPolicy="no-referrer"
        unoptimized={shouldUnoptimizeRemoteImage(still)}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 ${
          imageOnLeft
            ? 'bg-linear-to-r from-black/20 via-transparent to-[#050505] md:from-transparent'
            : 'bg-linear-to-l from-black/20 via-transparent to-[#050505] md:from-transparent'
        }`}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#050505]/80 via-transparent to-black/25 md:from-[#050505]/35"
      />
    </Link>
  );

  const copy = (
    <div
      className={`flex flex-col justify-center bg-[#050505] px-6 py-10 sm:px-8 md:px-10 md:py-16 lg:px-14 xl:px-16 ${
        imageOnLeft ? 'md:order-2' : 'md:order-1'
      }`}
    >
      {eyebrow ? (
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-brand-blue md:mb-5">
          {eyebrow}
        </p>
      ) : null}
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/45">{meta}</p>
      <h3 className="mt-3 text-balance text-[clamp(1.85rem,4vw,3.35rem)] font-bold leading-[1.08] tracking-tight text-white">
        <Link href={`/film/${film.id}`} className="transition-colors duration-300 hover:text-white/80">
          {film.title}
        </Link>
      </h3>
      {film.subtitle?.trim() ? (
        <p className="mt-3 max-w-xl text-base leading-snug text-white/55 md:text-lg">
          {film.subtitle.trim()}
        </p>
      ) : null}
      {film.description.trim() ? (
        <p className="mt-5 max-w-xl text-sm leading-[1.75] text-white/68 line-clamp-5 md:text-base md:leading-[1.75]">
          {film.description.trim()}
        </p>
      ) : null}
      <div className="mt-8">
        <Link
          href={`/film/${film.id}`}
          className="group/cta inline-flex items-center gap-2 rounded-full border border-white/20 bg-white px-5 py-2.5 text-sm font-bold text-neutral-900 transition-colors duration-300 hover:border-[#0072ce] hover:bg-[#0072ce] hover:text-white"
        >
          <Clapperboard size={16} strokeWidth={2} aria-hidden />
          {tFilm('viewSheet')}
        </Link>
      </div>
    </div>
  );

  return (
    <article
      className="grid min-h-[min(88vh,44rem)] grid-cols-1 md:grid-cols-2"
      data-role="featured-film"
    >
      {image}
      {copy}
    </article>
  );
}

export default function FeaturedFilms({ films, anchorId }: Props) {
  const t = useTranslations('pages.home');
  if (films.length === 0) return null;

  return (
    <section
      id={anchorId}
      aria-labelledby="home-featured-heading"
      className="border-t border-white/10 bg-[#050505]"
    >
      <h2 id="home-featured-heading" className="sr-only">
        {t('featuredEyebrow')}
      </h2>
      {films.slice(0, 2).map((film, index) => (
        <SectionReveal key={film.id} className={index > 0 ? 'border-t border-white/10' : undefined}>
          <FeaturedSplit
            film={film}
            imageOnLeft={index % 2 === 0}
            eyebrow={index === 0 ? t('featuredEyebrow') : undefined}
          />
        </SectionReveal>
      ))}
    </section>
  );
}
