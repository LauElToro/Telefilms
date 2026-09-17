'use client';

import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { FilmCard } from '@/components/FilmRow';
import SectionReveal from '@/components/SectionReveal';
import PublicPageHeader from '@/components/PublicPageHeader';
import { CHIP_OFF, CHIP_ON, EYEBROW } from '@/components/publicUi';
import { PAGE_SHELL } from '@/constants/layout';
import type { Film } from '@/types';
import { filmMatchesBrowseQuery } from '@/lib/filmSearch';

type Props = {
  footer: ReactNode;
  films: Film[];
};

function parseGenresParam(raw: string | null): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function buildQueryString(q: string, genres: Set<string>): string {
  const p = new URLSearchParams();
  const qt = q.trim();
  if (qt) p.set('q', qt);
  if (genres.size > 0) p.set('genres', [...genres].sort().join(','));
  const s = p.toString();
  return s ? `?${s}` : '';
}

export default function BrowsePageClient({ footer, films }: Props) {
  const t = useTranslations('pages.browse');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const qFromUrl = searchParams.get('q') ?? '';
  const genresKey = searchParams.get('genres') ?? '';
  const genresFromUrl = useMemo(() => parseGenresParam(genresKey || null), [genresKey]);

  const replaceQuery = useCallback(
    (next: { q: string; genres: Set<string> }) => {
      const qs = buildQueryString(next.q, next.genres);
      router.replace(`${pathname}${qs}`, { scroll: false });
    },
    [pathname, router],
  );

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const f of films) {
      for (const g of f.genres) set.add(g);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [films]);

  const filtered = useMemo(() => {
    return films.filter((f) => {
      if (genresFromUrl.size > 0) {
        const any = [...genresFromUrl].some((g) => f.genres.includes(g));
        if (!any) return false;
      }
      if (!filmMatchesBrowseQuery(f, qFromUrl)) return false;
      return true;
    });
  }, [films, genresFromUrl, qFromUrl]);

  const toggleGenre = (g: string) => {
    const next = new Set(genresFromUrl);
    if (next.has(g)) next.delete(g);
    else next.add(g);
    replaceQuery({ q: qFromUrl, genres: next });
  };

  const clearGenres = () => {
    replaceQuery({ q: qFromUrl, genres: new Set() });
  };

  const hasActiveFilters = qFromUrl.trim().length > 0 || genresFromUrl.size > 0;

  return (
    <InnerLayout footer={footer}>
      <main>
        <PublicPageHeader title={t('title')} lead={t('lead')}>
          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${EYEBROW} mr-1 w-full sm:w-auto`}>{t('genresLabel')}</span>
              {genresFromUrl.size > 0 ? (
                <button type="button" onClick={clearGenres} className={CHIP_OFF}>
                  {t('clearGenres')}
                </button>
              ) : null}
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => router.replace(pathname, { scroll: false })}
                  className={CHIP_OFF}
                >
                  {t('clearFilters')}
                </button>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {genres.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGenre(g)}
                  className={genresFromUrl.has(g) ? CHIP_ON : CHIP_OFF}
                >
                  {g}
                </button>
              ))}
            </div>
            <p className="mt-6 text-sm text-white/45">{t('results', { count: filtered.length })}</p>
          </div>
        </PublicPageHeader>

        <div className={`${PAGE_SHELL} pb-20 md:pb-28`}>
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-white/60">{t('empty')}</p>
          ) : (
            <SectionReveal className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6 lg:grid-cols-5 xl:grid-cols-6">
              {filtered.map((film, index) => (
                <div key={film.id} className="flex h-full min-h-0 w-full">
                  <FilmCard film={film} index={index} />
                </div>
              ))}
            </SectionReveal>
          )}
        </div>
      </main>
    </InnerLayout>
  );
}
