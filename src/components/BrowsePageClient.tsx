'use client';

import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import Image from 'next/image';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import SectionReveal from '@/components/SectionReveal';
import PublicPageHeader from '@/components/PublicPageHeader';
import { CHIP_OFF, CHIP_ON, EYEBROW } from '@/components/publicUi';
import { PAGE_SHELL } from '@/constants/layout';
import type { Film } from '@/types';
import { displayFilmGenre } from '@/lib/filmGenresI18n';
import { filmMatchesBrowseQuery } from '@/lib/filmSearch';
import { formatFilmYear, hasDisplayableFilmMeta } from '@/lib/filmYear';
import { shouldUnoptimizeRemoteImage } from '@/lib/remoteImagePolicy';
import { Link } from '@/i18n/navigation';

type Props = {
  footer: ReactNode;
  films: Film[];
};

type SortMode = 'newest' | 'az';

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

function CatalogPoster({ film }: { film: Film }) {
  const t = useTranslations('film');
  const tPage = useTranslations('pages.film');
  const year = formatFilmYear(film.year);
  const director = hasDisplayableFilmMeta(film.director) ? film.director.trim() : 'Alex Rivera';
  const cast = film.cast?.trim() || 'María Costa, Leo Duarte, Nina Vidal';

  return (
    <article className="group relative flex flex-col" data-role="film-card">
      <h2
        className="flex items-end pb-2.5 font-serif text-base font-medium leading-snug text-white sm:text-lg lg:text-xl"
        style={{ minHeight: '4.15rem' }}
      >
        {film.title}
      </h2>
      <div className="relative mt-3 aspect-[2/3] overflow-hidden border-t border-white/25 bg-black">
        <Image
          src={film.thumbnail}
          alt={t('posterAlt', {
            title: film.title,
            year,
            genres: film.genres.slice(0, 2).map(displayFilmGenre).join(' · '),
          })}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          referrerPolicy="no-referrer"
          unoptimized={shouldUnoptimizeRemoteImage(film.thumbnail)}
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-[#f6f6f7]/92 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 md:p-5">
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

        <div className={`${PAGE_SHELL} pb-20 md:pb-28`}>
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-brand-muted">{t('empty')}</p>
          ) : (
            <SectionReveal
              className="grid grid-cols-2 gap-3 min-[380px]:gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5"
              style={{ rowGap: '2.75rem' }}
            >
              {filtered.map((film) => (
                <CatalogPoster key={film.id} film={film} />
              ))}
            </SectionReveal>
          )}
        </div>
      </main>
    </InnerLayout>
  );
}
