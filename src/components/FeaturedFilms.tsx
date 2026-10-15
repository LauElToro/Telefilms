'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import SectionReveal from '@/components/SectionReveal';
import CatalogPoster from '@/components/CatalogPoster';
import { CHIP_OFF } from '@/components/publicUi';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import { displayFilmGenre } from '@/lib/filmGenresI18n';

type Props = {
  films: Film[];
  genres?: string[];
  anchorId?: string;
};

export default function FeaturedFilms({ films, genres = [], anchorId }: Props) {
  const t = useTranslations('pages.home');
  const tBrowse = useTranslations('pages.browse');
  if (films.length === 0) return null;

  return (
    <section
      id={anchorId}
      aria-labelledby="home-featured-heading"
      data-surface="band"
      className="border-t border-white/10 bg-brand-ink"
    >
      <SectionReveal className={`${PAGE_SHELL} py-12 md:py-16`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2
            id="home-featured-heading"
            className="font-ui text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-tight text-white"
          >
            {tBrowse('title')}
          </h2>
          <Link
            href="/browse"
            className="font-sans text-sm uppercase tracking-[0.14em] text-white/70 underline decoration-brand-highlight decoration-2 underline-offset-4 transition-colors hover:text-white"
          >
            {t('contentSeeAll')}
          </Link>
        </div>
        {genres.length > 0 ? (
          <nav
            aria-label={tBrowse('genresLabel')}
            className="mt-6 flex gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,#000_92%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {genres.map((g) => (
              <Link
                key={g}
                href={`/browse?genres=${encodeURIComponent(g)}`}
                className={`${CHIP_OFF} shrink-0 whitespace-nowrap`}
              >
                {displayFilmGenre(g)}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="mt-8 grid grid-cols-2 gap-3 min-[380px]:gap-3.5 sm:grid-cols-3 md:grid-cols-5 lg:gap-5" style={{ rowGap: '2.75rem' }}>
          {films.map((film) => (
            <CatalogPoster
              key={film.id}
              film={film}
              headingLevel="h3"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            />
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
