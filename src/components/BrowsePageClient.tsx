'use client';

import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { FilmCard } from '@/components/FilmRow';
import { FILMS } from '@/data/mockData';
import { PAGE_SHELL } from '@/constants/layout';

type Props = {
  footer: ReactNode;
};

export default function BrowsePageClient({ footer }: Props) {
  const t = useTranslations('pages.browse');
  const [genre, setGenre] = useState<string | null>(null);

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const f of FILMS) {
      for (const g of f.genres) set.add(g);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, []);

  const filtered = useMemo(() => {
    if (!genre) return FILMS;
    return FILMS.filter((f) => f.genres.includes(genre));
  }, [genre]);

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-6 md:pt-32 md:pb-8`}>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            {t('title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed">
            {t('lead')}
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGenre(null)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                genre === null
                  ? 'bg-brand-blue text-white'
                  : 'bg-white/10 text-white/90 hover:bg-white/15'
              }`}
            >
              {t('filterAll')}
            </button>
            {genres.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenre(g)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  genre === g
                    ? 'bg-brand-blue text-white'
                    : 'bg-white/10 text-white/90 hover:bg-white/15'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-white/55">
            {t('results', { count: filtered.length })}
          </p>
        </header>

        <div className={`${PAGE_SHELL} pb-20 md:pb-28`}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {filtered.map((film, index) => (
              <div key={film.id} className="flex justify-center">
                <FilmCard film={film} index={index} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
