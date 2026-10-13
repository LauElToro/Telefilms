'use client';

import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import SectionReveal from '@/components/SectionReveal';
import PublicPageHeader from '@/components/PublicPageHeader';
import CatalogPoster from '@/components/CatalogPoster';
import { CHIP_OFF, CHIP_ON, EYEBROW } from '@/components/publicUi';
import type { Film } from '@/types';
import { displayFilmGenre } from '@/lib/filmGenresI18n';
import { filmMatchesBrowseQuery } from '@/lib/filmSearch';

type Props = {
  footer: ReactNode;
  films: Film[];
};

type SortMode = 'newest' | 'az';

const BROWSE_SHELL =
  'mx-auto w-full max-w-[1920px] px-5 sm:px-8 md:px-12 lg:px-[clamp(3.5rem,7vw,9rem)]';

function parseGenresParam(raw: string | null): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function buildQueryString(q: string, genres: Set<string>, sort: SortMode): string {
  const p = new URLSearchParams();
  const qt = q.trim();
  if (qt) p.set('q', qt);
  if (genres.size > 0) p.set('genres', [...genres].sort().join(','));
  if (sort === 'az') p.set('sort', 'az');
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
  const sort: SortMode = searchParams.get('sort') === 'az' ? 'az' : 'newest';

  const replaceQuery = useCallback(
    (next: { q: string; genres: Set<string>; sort: SortMode }) => {
      const qs = buildQueryString(next.q, next.genres, next.sort);
      router.replace(`${pathname}${qs}`, { scroll: false });
    },
    [pathname, router],
  );

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const f of films) {
      for (const g of f.genres) set.add(g);
    }
    return [...set].sort((a, b) => displayFilmGenre(a).localeCompare(displayFilmGenre(b), 'es'));
  }, [films]);

  const filtered = useMemo(() => {
    const list = films.filter((f) => {
      if (genresFromUrl.size > 0) {
        const any = [...genresFromUrl].some((g) => f.genres.includes(g));
        if (!any) return false;
      }
      if (!filmMatchesBrowseQuery(f, qFromUrl)) return false;
      return true;
    });
    return [...list].sort((a, b) =>
      sort === 'az' ? a.title.localeCompare(b.title, 'es') : (b.year || 0) - (a.year || 0),
    );
  }, [films, genresFromUrl, qFromUrl, sort]);

  const toggleGenre = (g: string) => {
    const next = new Set(genresFromUrl);
    if (next.has(g)) next.delete(g);
    else next.add(g);
    replaceQuery({ q: qFromUrl, genres: next, sort });
  };

  const clearGenres = () => {
    replaceQuery({ q: qFromUrl, genres: new Set(), sort });
  };

  const hasActiveFilters = qFromUrl.trim().length > 0 || genresFromUrl.size > 0;

  const sortBtn = (mode: SortMode, label: string) => (
    <button
      type="button"
      onClick={() => replaceQuery({ q: qFromUrl, genres: genresFromUrl, sort: mode })}
      className={
        sort === mode
          ? 'font-sans text-sm font-normal uppercase tracking-[0.14em] text-white underline decoration-brand-highlight decoration-2 underline-offset-4'
          : 'font-sans text-sm font-normal uppercase tracking-[0.14em] text-brand-muted transition-colors hover:text-white'
      }
      aria-pressed={sort === mode}
    >
      {label}
    </button>
  );

  return (
    <InnerLayout footer={footer}>
      <main>
        <PublicPageHeader title={t('title')} lead={t('lead')} shellClassName={BROWSE_SHELL}>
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
                  {displayFilmGenre(g)}
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className={EYEBROW}>{t('sortLabel')}</span>
              {sortBtn('newest', t('sortNewest'))}
              {sortBtn('az', t('sortAz'))}
            </div>
            <p className="mt-6 text-sm text-brand-muted">{t('results', { count: filtered.length })}</p>
          </div>
        </PublicPageHeader>

        <div className={`${BROWSE_SHELL} pb-24 pt-6 md:pb-36 md:pt-10`}>
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-brand-muted">{t('empty')}</p>
          ) : (
            <SectionReveal
              className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4 lg:gap-x-[clamp(2.25rem,4vw,4.5rem)]"
              style={{ rowGap: 'clamp(3rem, 6vw, 5.5rem)' }}
            >
              {filtered.map((film) => (
                <CatalogPoster key={film.id} film={film} titleAbove />
              ))}
            </SectionReveal>
          )}
        </div>
      </main>
    </InnerLayout>
  );
}
