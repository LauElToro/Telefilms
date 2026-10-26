'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, GalleryHorizontalEnd, Newspaper, Pencil, Search, SearchX, Star } from 'lucide-react';
import AdminPressDelete from '@/components/admin/AdminPressDelete';
import AdminPager, { ADMIN_PAGE_SIZE } from '@/components/admin/AdminPager';
import { Badge, EmptyState, Segmented, cx, ui } from '@/components/admin/ui';

type PressRow = {
  id: string;
  title: string;
  titleEn: string;
  category: string;
  categoryEn: string;
  author: string;
  published: boolean;
  publishedAt: string;
  imageUrl: string;
  featuredOnHome: boolean;
  featuredInCarousel: boolean;
  externalUrl: string;
  region: string;
  country: string | null;
  countryLabel: string;
  updatedAt: string;
};

type Status = 'all' | 'published' | 'draft' | 'featured' | 'carousel';
type SortKey = 'updated' | 'recent' | 'oldest' | 'title';

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const dateFmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminPressTableClient({
  secret,
  items,
  showRegion,
}: {
  secret: string;
  items: PressRow[];
  showRegion: boolean;
}) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<Status>('all');
  const [sort, setSort] = useState<SortKey>('updated');
  const qn = normalize(q);

  const counts = useMemo(
    () => ({
      all: items.length,
      published: items.filter((a) => a.published).length,
      draft: items.filter((a) => !a.published).length,
      featured: items.filter((a) => a.featuredOnHome).length,
      carousel: items.filter((a) => a.featuredInCarousel).length,
    }),
    [items],
  );

  const visible = useMemo(() => {
    const filtered = items.filter((a) => {
      if (status === 'published' && !a.published) return false;
      if (status === 'draft' && a.published) return false;
      if (status === 'featured' && !a.featuredOnHome) return false;
      if (status === 'carousel' && !a.featuredInCarousel) return false;
      if (!qn) return true;
      return normalize([a.title, a.titleEn, a.category, a.categoryEn, a.author].join(' ')).includes(qn);
    });
    filtered.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
      if (sort === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
      const r = a.publishedAt.localeCompare(b.publishedAt);
      return sort === 'oldest' ? r : -r;
    });
    return filtered;
  }, [items, qn, status, sort]);

  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [qn, status, sort]);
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
            { value: 'featured', label: 'Destacadas', count: counts.featured },
            { value: 'carousel', label: 'Carrusel', count: counts.carousel },
          ]}
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className={ui.selectInline}
          aria-label="Ordenar"
        >
          <option value="updated">Editadas recientemente</option>
          <option value="recent">Más recientes</option>
          <option value="oldest">Más antiguas</option>
          <option value="title">Título A–Z</option>
        </select>
      </div>

      <div className={cx(ui.card, 'overflow-hidden')}>
        <div className="border-b border-adm-line p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por título, categoría o autor…"
              className={cx(ui.input, 'pl-9')}
              aria-label="Buscar noticias"
            />
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Todavía no hay noticias"
            description="Creá la primera nota de prensa."
            className="m-4"
            action={
              <Link href={`/admin/${secret}/press/new`} className={ui.btnPrimary}>
                Nueva noticia
              </Link>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState icon={SearchX} title="Sin resultados" description="Probá con otra búsqueda o cambiá el filtro." className="m-4" />
        ) : (
          <ul className="divide-y divide-adm-line">
            {pageRows.map((a) => {
              const href = `/admin/${secret}/press/${a.id}/edit`;
              return (
                <li key={a.id} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-adm-raised/50">
                  <Link href={href} className="flex min-w-0 flex-1 items-center gap-3.5">
                    {a.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.imageUrl}
                        alt=""
                        loading="lazy"
                        className="h-[54px] w-24 shrink-0 rounded-[8px] border border-adm-line bg-adm-raised object-cover"
                      />
                    ) : (
                      <span className="flex h-[54px] w-24 shrink-0 items-center justify-center rounded-[8px] border border-dashed border-adm-line-strong text-adm-subtle">
                        <Newspaper className="h-4 w-4" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-bold text-adm-fg">{a.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-adm-muted">
                        {[a.category, a.author?.trim(), dateFmt.format(new Date(a.publishedAt))].filter(Boolean).join(' · ')}
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        <Badge tone={a.published ? 'ok' : 'warn'} dot>
                          {a.published ? 'Publicada' : 'Borrador'}
                        </Badge>
                        {a.featuredOnHome ? (
                          <Badge tone="accent">
                            <Star className="h-3 w-3 fill-current" /> Destacada
                          </Badge>
                        ) : null}
                        {a.featuredInCarousel ? (
                          <Badge tone="accent">
                            <GalleryHorizontalEnd className="h-3 w-3" /> Carrusel
                          </Badge>
                        ) : null}
                        {a.externalUrl?.trim() ? (
                          <Badge>
                            <ExternalLink className="h-3 w-3" /> Enlace externo
                          </Badge>
                        ) : null}
                        {!a.titleEn?.trim() ? <Badge>Sin inglés</Badge> : null}
                        {a.country ? (
                          <Badge tone="accent">Solo {a.countryLabel}</Badge>
                        ) : showRegion ? (
                          <Badge>{a.region === 'EU' ? 'España' : 'LATAM'}</Badge>
                        ) : null}
                      </span>
                    </span>
                  </Link>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <Link href={href} className={ui.iconBtn} title="Editar" aria-label={`Editar ${a.title}`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <AdminPressDelete secret={secret} id={a.id} title={a.title} />
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <AdminPager page={page} total={visible.length} onPage={setPage} />
    </div>
  );
}
