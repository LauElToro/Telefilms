'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import SectionReveal from '@/components/SectionReveal';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';

type Props = {
  films: Film[];
  anchorId?: string;
};

export default function FeaturedFilms({ films, anchorId }: Props) {
  const t = useTranslations('pages.home');
  const tFilm = useTranslations('film');
  if (films.length === 0) return null;

  return (
    <section
      id={anchorId}
      aria-labelledby="home-featured-heading"
      data-surface="band"
      className="border-t border-white/10 bg-brand-ink"
    >
      <SectionReveal className={`${PAGE_SHELL} py-12 md:py-16`}>
        <h2
          id="home-featured-heading"
          className="font-ui text-[clamp(2rem,5vw,3.5rem)] font-semibold tracking-tight text-white"
        >
          {t('catalogTitle')}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 min-[480px]:gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {films.map((film) => {
            const still = film.backdrop || film.thumbnail;
            return (
              <article key={film.id}>
                <Link href={`/film/${film.id}`} className="group block">
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <Image
                      src={still}
                      alt={t('featuredImageAlt', { title: film.title, year: film.year })}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                      referrerPolicy="no-referrer"
                      unoptimized={shouldUnoptimizeRemoteImage(still)}
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-medium leading-snug text-white transition-colors group-hover:text-brand-highlight min-[480px]:text-base lg:text-xl">
                    {film.title}
                  </h3>
                  <span className="sr-only">{tFilm('viewSheet')}</span>
                </Link>
              </article>
            );
          })}
        </div>
      </SectionReveal>
    </section>
  );
}
