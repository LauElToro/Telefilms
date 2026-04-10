'use client';

import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { FilmCard } from '@/components/FilmRow';
import { FILMS } from '@/data/mockData';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  footer: ReactNode;
};

export default function BrowsePageClient({ footer }: Props) {
  const t = useTranslations('pages.browse');
  const { version } = useUiVersion();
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

  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const h1 = isV3
    ? 'text-4xl md:text-5xl font-serif font-bold tracking-tight text-stone-900'
    : isV2
      ? 'text-4xl font-bold tracking-tight text-white drop-shadow-sm md:text-5xl'
      : 'text-4xl md:text-5xl font-bold tracking-tight text-white';

  const lead = isV3
    ? 'mt-4 max-w-2xl text-base md:text-lg text-stone-600 leading-relaxed'
    : isV2
      ? 'mt-4 max-w-2xl border-l-2 border-cyan-200/40 pl-4 text-base leading-relaxed text-white/88 md:text-lg'
      : 'mt-4 max-w-2xl text-base md:text-lg text-white/80 leading-relaxed';

  const chipOn =
    isV3
      ? 'bg-brand-blue text-white'
      : isV2
        ? 'bg-[#040b14] font-semibold text-cyan-50 shadow-md ring-1 ring-white/15'
        : 'bg-brand-blue text-white';

  const chipOff =
    isV3
      ? 'bg-stone-200 text-stone-800 hover:bg-stone-300'
      : isV2
        ? 'border border-white/15 bg-white/10 text-white/90 backdrop-blur-sm hover:border-white/25 hover:bg-white/16'
        : 'bg-white/10 text-white/90 hover:bg-white/15';

  const resultsMuted = isV3 ? 'text-stone-500' : 'text-white/55';

  return (
    <InnerLayout footer={footer}>
      <main>
        <header className={`${PAGE_SHELL} pt-28 pb-6 md:pt-32 md:pb-8`}>
          <h1 className={h1}>{t('title')}</h1>
          <p className={lead}>{t('lead')}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGenre(null)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                genre === null ? chipOn : chipOff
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
                  genre === g ? chipOn : chipOff
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <p className={`mt-4 text-sm ${resultsMuted}`}>
            {t('results', { count: filtered.length })}
          </p>
        </header>

        <div className={`${PAGE_SHELL} pb-20 md:pb-28`}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {filtered.map((film, index) => (
              <div key={film.id} className="flex justify-center">
                <FilmCard film={film} index={index} uiVersion={version} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </InnerLayout>
  );
}
