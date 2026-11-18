'use client';

import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import SectionReveal from '@/components/SectionReveal';
import PublicPageHeader from '@/components/PublicPageHeader';
import CatalogPoster from '@/components/CatalogPoster';
import { CHIP_OFF, CHIP_ON, EYEBROW } from '@/components/publicUi';
import { Link } from '@/i18n/navigation';
import type { Film } from '@/types';
import { displayFilmGenre } from '@/lib/filmGenresI18n';
import { filmMatchesBrowseQuery } from '@/lib/filmSearch';
import { CATALOG_SHELL } from '@/constants/layout';

type Props = {
  footer: ReactNode;
  films: Film[];
};

type SortMode = 'newest' | 'az';

const BROWSE_SHELL = CATALOG_SHELL;
const PAGE_SIZE = 24;

function parseGenresParam(raw: string | null): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function buildQueryString(q: string, genres: Set<string>, sort: SortMode, page = 1): string {
  const p = new URLSearchParams();
  const qt = q.trim();
  if (qt) p.set('q', qt);
  if (genres.size > 0) p.set('genres', [...genres].sort().join(','));
  if (sort === 'az') p.set('sort', 'az');
  if (page > 1) p.set('page', String(page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

function pageWindow(page: number, pages: number): Array<number | 'gap'> {
  const wanted = [1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages);
  const nums = [...new Set(wanted)].sort((a, b) => a - b);
  const out: Array<number | 'gap'> = [];
  let prev = 0;
  for (const n of nums) {
    if (prev && n - prev > 1) out.push('gap');
    out.push(n);
    prev = n;
  }
  return out;
}

const pageBtn =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-full px-2.5 font-sans text-sm text-white/80 transition-colors hover:text-white';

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

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rawPage = searchParams.get('page');
  const requested = Number.parseInt(rawPage ?? '', 10);
  const page = Math.min(
    Number.isFinite(requested) && requested > 0 ? requested : 1,
    pages,
  );
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(filtered.length, page * PAGE_SIZE);

  useEffect(() => {
    if (rawPage == null) return;
    const parsed = Number.parseInt(rawPage, 10);
    const outOfRange = !Number.isFinite(parsed) || parsed < 1 || parsed > pages;
    if (!outOfRange && parsed !== 1) return;
    const qs = buildQueryString(qFromUrl, genresFromUrl, sort, outOfRange ? page : 1);
    router.replace(`${pathname}${qs}`, { scroll: false });
  }, [rawPage, pages, page, qFromUrl, genresFromUrl, sort, pathname, router]);

  const pageHref = (n: number) => `/browse${buildQueryString(qFromUrl, genresFromUrl, sort, n)}`;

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
            <>
              <SectionReveal
                className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4 lg:gap-x-[clamp(2.25rem,4vw,4.5rem)]"
                style={{ rowGap: 'clamp(3rem, 6vw, 5.5rem)' }}
              >
                {visible.map((film) => (
                  <CatalogPoster key={film.id} film={film} />
                ))}
              </SectionReveal>
              {pages > 1 ? (
                <nav
                  data-catalog-pages
                  aria-label={t('pageLabel')}
                  className="mt-14 flex flex-col items-center gap-4 md:mt-16"
                >
                  <p className="font-sans text-sm text-brand-muted">
                    {t('pageRange', { from, to, total: filtered.length })}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {page <= 1 ? (
                      <span className="inline-flex h-9 items-center gap-1 rounded-full px-3 font-sans text-sm text-white/35">
                        <ChevronLeft className="h-4 w-4" aria-hidden />
                        {t('pagePrev')}
                      </span>
                    ) : (
                      <Link href={pageHref(page - 1)} className={`${pageBtn} gap-1 px-3`}>
                        <ChevronLeft className="h-4 w-4" aria-hidden />
                        {t('pagePrev')}
                      </Link>
                    )}
                    {pageWindow(page, pages).map((item, i) =>
                      item === 'gap' ? (
                        <span key={`gap-${i}`} className="px-1 text-sm text-white/45" aria-hidden>
                          …
                        </span>
                      ) : item === page ? (
                        <span
                          key={item}
                          aria-current="page"
                          className="inline-flex h-9 min-w-9 items-center justify-center rounded-full px-2.5 font-sans text-sm font-semibold text-white"
                        >
                          {item}
                        </span>
                      ) : (
                        <Link key={item} href={pageHref(item)} className={pageBtn}>
                          {item}
                        </Link>
                      ),
                    )}
                    {page >= pages ? (
                      <span className="inline-flex h-9 items-center gap-1 rounded-full px-3 font-sans text-sm text-white/35">
                        {t('pageNext')}
                        <ChevronRight className="h-4 w-4" aria-hidden />
                      </span>
                    ) : (
                      <Link href={pageHref(page + 1)} className={`${pageBtn} gap-1 px-3`}>
                        {t('pageNext')}
                        <ChevronRight className="h-4 w-4" aria-hidden />
                      </Link>
                    )}
                  </div>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </main>
    </InnerLayout>
  );
}
