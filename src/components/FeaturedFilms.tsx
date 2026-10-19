'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import SectionReveal from '@/components/SectionReveal';
import CatalogPoster from '@/components/CatalogPoster';
import type { Film } from '@/types';
import { CATALOG_SHELL } from '@/constants/layout';

type Props = {
  films: Film[];
  anchorId?: string;
};

export default function FeaturedFilms({ films, anchorId }: Props) {
  const t = useTranslations('pages.home');
  const tBrowse = useTranslations('pages.browse');
  if (films.length === 0) return null;

  return (
    <section
      id={anchorId}
      aria-label={tBrowse('title')}
      data-surface="band"
      className="border-t border-white/10 bg-brand-ink"
    >
      <SectionReveal className={`${CATALOG_SHELL} py-12 md:py-16`}>
        <div className="flex justify-end">
          <Link
            href="/browse"
            className="font-sans text-sm uppercase tracking-[0.14em] text-white/70 underline decoration-brand-highlight decoration-2 underline-offset-4 transition-colors hover:text-white"
          >
            {t('contentSeeAll')}
          </Link>
        </div>

        <div
          className="mt-6 grid grid-cols-2 gap-x-4 sm:gap-x-6 md:grid-cols-4 lg:gap-x-[clamp(2.25rem,4vw,4.5rem)]"
          style={{ rowGap: 'clamp(2rem, 5vw, 3rem)' }}
        >
          {films.map((film) => (
            <CatalogPoster
              key={film.id}
              film={film}
              headingLevel="h3"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
