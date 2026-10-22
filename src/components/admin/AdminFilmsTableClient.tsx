'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Clapperboard, Pencil, Search, SearchX } from 'lucide-react';
import AdminFilmDelete from '@/components/admin/AdminFilmDelete';
import AdminPager, { ADMIN_PAGE_SIZE } from '@/components/admin/AdminPager';
import { Badge, EmptyState, Segmented, cx, ui } from '@/components/admin/ui';

type FilmRow = {
  id: string;
  title: string;
  subtitle: string | null;
  director: string;
  castText: string;
  year: number;
  published: boolean;
  bannerOrder: number | null;
  thumbnailUrl: string;
  region: string;
  country: string | null;
  updatedAt: string;
};

export type FilmStatusFilter = 'all' | 'published' | 'draft' | 'banner';
type SortKey = 'title' | 'year' | 'updated';
type RegionFilter = 'all' | 'LATAM' | 'EU';
/** `all`, `regional` (sin país) o un código de país. */
type CountryFilter = string;

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const dateFmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminFilmsTableClient({
  secret,
  films,
  canDelete,
  ownCountry = null,
  showRegion,
  countries = [],
  initialStatus = 'all',
}: {
  secret: string;
  films: FilmRow[];
  canDelete: boolean;
  /** Usuario de un país: puede borrar las películas propias de su país. */
  ownCountry?: string | null;
  showRegion: boolean;
  countries?: { code: string; label: string }[];
  initialStatus?: FilmStatusFilter;
}) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<FilmStatusFilter>(initialStatus);
  const [regionF, setRegionF] = useState<RegionFilter>('all');
  const [countryF, setCountryF] = useState<CountryFilter>('all');
  const [sort, setSort] = useState<SortKey>('updated');
  const qn = normalize(q);
  const labelOf = (code: string) => countries.find((c) => c.code === code)?.label ?? code;
  const usedCountries = useMemo(
    () => [...new Set(films.map((f) => f.country).filter((c): c is string => Boolean(c)))],
    [films],
  );
  const countryOptions = countries.filter((c) => usedCountries.includes(c.code) || c.code === ownCountry);

  const inRegion = useMemo(
    () =>
      films.filter((f) => {
        if (regionF !== 'all' && f.region !== regionF) return false;
        if (countryF === 'regional') return !f.country;
        if (countryF !== 'all') return f.country === countryF;
        return true;
      }),
    [films, regionF, countryF],
  );

  const counts = useMemo(
    () => ({
      all: inRegion.length,
      published: inRegion.filter((f) => f.published).length,
      draft: inRegion.filter((f) => !f.published).length,
      banner: inRegion.filter((f) => f.bannerOrder != null).length,
    }),
    [inRegion],
  );

  const visible = useMemo(() => {
    const filtered = inRegion.filter((f) => {
      if (status === 'published' && !f.published) return false;
      if (status === 'draft' && f.published) return false;
      if (status === 'banner' && f.bannerOrder == null) return false;
      if (!qn) return true;
      return normalize([f.title, f.subtitle ?? '', f.director, f.castText, String(f.year)].join(' ')).includes(qn);
    });
    filtered.sort((a, b) => {
      if (sort === 'year') return b.year - a.year || a.title.localeCompare(b.title, 'es');
      if (sort === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
      if (status === 'banner') return (a.bannerOrder ?? 0) - (b.bannerOrder ?? 0);
      return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
    });
    return filtered;
  }, [inRegion, qn, status, sort]);

  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [qn, status, sort, regionF, countryF]);
  const pageRows = visible.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented
          label="Estado"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'Todas', count: counts.all },
            { value: 'published', label: 'Publicadas', count: counts.published },
            { value: 'draft', label: 'Borradores', count: counts.draft },
            { value: 'banner', label: 'En banner', count: counts.banner },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          {showRegion ? (
            <Segmented
              label="Región"
              size="sm"
              value={regionF}
              onChange={setRegionF}
              options={[
                { value: 'all', label: 'Todas' },
                { value: 'LATAM', label: 'LATAM' },
                { value: 'EU', label: 'España' },
              ]}
            />
          ) : null}
          {countryOptions.length ? (
            <select
              value={countryF}
              onChange={(e) => setCountryF(e.target.value)}
              className={ui.selectInline}
              aria-label="Filtrar por país"
            >
              <option value="all">Todos los países</option>
              <option value="regional">Solo regionales</option>
              {countryOptions.map((c) => (
                <option key={c.code} value={c.code}>
                  Solo {c.label}
                </option>
              ))}
            </select>
          ) : null}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className={ui.selectInline}
            aria-label="Ordenar"
          >
            <option value="updated">Editadas recientemente</option>
            <option value="title">Título A–Z</option>
            <option value="year">Año, más nuevas</option>
          </select>
        </div>
      </div>

      <div className={cx(ui.card, 'overflow-hidden')}>
        <div className="border-b border-adm-line p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por título, director, reparto o año…"
              className={cx(ui.input, 'pl-9')}
              aria-label="Buscar películas"
            />
          </div>
        </div>

        {films.length === 0 ? (
          <EmptyState
            icon={Clapperboard}
            title="Todavía no hay películas"
            description="Creá la primera ficha y aparece en el catálogo."
            className="m-4"
            action={
              canDelete ? (
                <Link href={`/admin/${secret}/films/new`} className={ui.btnPrimary}>
                  Nueva película
                </Link>
              ) : null
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState icon={SearchX} title="Sin resultados" description="Probá con otra búsqueda o cambiá el filtro." className="m-4" />
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1fr)_7rem_8rem_6.5rem_5.5rem] gap-4 border-b border-adm-line px-4 py-2.5 md:grid">
              <span className={ui.overline}>Película</span>
              <span className={ui.overline}>Estado</span>
              <span className={ui.overline}>Editada</span>
              <span className={ui.overline}>Banner</span>
              <span className={cx(ui.overline, 'text-right')}>Acciones</span>
            </div>
            <ul className="divide-y divide-adm-line">
              {pageRows.map((f) => {
                const href = `/admin/${secret}/films/${f.id}/edit`;
                return (
                  <li
                    key={f.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-adm-raised/50 md:grid-cols-[minmax(0,1fr)_7rem_8rem_6.5rem_5.5rem]"
                  >
                    <Link href={href} className="flex min-w-0 items-center gap-3">
                      {f.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f.thumbnailUrl}
                          alt=""
                          loading="lazy"
                          className="h-[60px] w-10 shrink-0 rounded-[7px] border border-adm-line bg-adm-raised object-cover"
                        />
                      ) : (
                        <span className="flex h-[60px] w-10 shrink-0 items-center justify-center rounded-[7px] border border-dashed border-adm-line-strong text-adm-subtle">
                          <Clapperboard className="h-4 w-4" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-bold text-adm-fg">{f.title}</span>
                        <span className="mt-0.5 block truncate text-xs text-adm-muted">
                          {[f.year, f.director, f.subtitle?.trim()].filter(Boolean).join(' · ')}
                        </span>
                        <span className="mt-1.5 flex flex-wrap gap-1.5 md:hidden">
                          <Badge tone={f.published ? 'ok' : 'warn'} dot>
                            {f.published ? 'Publicada' : 'Borrador'}
                          </Badge>
                          {f.bannerOrder != null ? <Badge tone="accent">Banner #{f.bannerOrder}</Badge> : null}
                        </span>
                      </span>
                      {f.country ? (
                        <span className="ml-auto hidden shrink-0 sm:block">
                          <Badge tone="accent">Solo {labelOf(f.country)}</Badge>
                        </span>
                      ) : showRegion ? (
                        <span className="ml-auto hidden shrink-0 sm:block">
                          <Badge>{f.region === 'EU' ? 'España' : 'LATAM'}</Badge>
                        </span>
                      ) : null}
                    </Link>
                    <span className="hidden md:block">
                      <Badge tone={f.published ? 'ok' : 'warn'} dot>
                        {f.published ? 'Publicada' : 'Borrador'}
                      </Badge>
                    </span>
                    <span className="hidden text-xs tabular-nums text-adm-muted md:block">
                      {dateFmt.format(new Date(f.updatedAt))}
                    </span>
                    <span className="hidden md:block">
                      {f.bannerOrder != null ? (
                        <Badge tone="accent">#{f.bannerOrder}</Badge>
                      ) : (
                        <span className="text-xs text-adm-subtle">—</span>
                      )}
                    </span>
                    <span className="flex items-center justify-end gap-1.5">
                      <Link href={href} className={ui.iconBtn} title="Editar" aria-label={`Editar ${f.title}`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                      {canDelete || (ownCountry && f.country === ownCountry) ? (
                        <AdminFilmDelete secret={secret} id={f.id} title={f.title} />
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      <AdminPager page={page} total={visible.length} onPage={setPage} />
    </div>
  );
}
