'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import AdminPressDelete from '@/components/admin/AdminPressDelete';
import AdminPager, { ADMIN_PAGE_SIZE } from '@/components/admin/AdminPager';

type PressRow = {
  id: string;
  title: string;
  titleEn: string;
  category: string;
  categoryEn: string;
  author: string;
  published: boolean;
  publishedAt: string;
};

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function AdminPressTableClient({
  secret,
  items,
}: {
  secret: string;
  items: PressRow[];
}) {
  const [q, setQ] = useState('');
  const qn = normalize(q);
  const [sortKey, setSortKey] = useState<'publishedAt' | 'title' | 'category' | 'published'>('publishedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  function cmpLocale(a: string, b: string) {
    return a.localeCompare(b, 'es', { sensitivity: 'base' });
  }

  function getPublishedAtMs(row: PressRow): number {
    const d = new Date(row.publishedAt);
    const t = d.getTime();
    return Number.isFinite(t) ? t : 0;
  }

  const visible = useMemo(() => {
    const filtered = qn
      ? items.filter((a) => {
          const blob = normalize(
            [a.title, a.titleEn, a.category, a.categoryEn, a.author].join(' '),
          );
          return blob.includes(qn);
        })
      : items.slice();

    const dir = sortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      let r = 0;
      switch (sortKey) {
        case 'publishedAt':
          r = getPublishedAtMs(a) - getPublishedAtMs(b);
          break;
        case 'title':
          r = cmpLocale(a.title, b.title);
          break;
        case 'category':
          r = cmpLocale(a.category, b.category);
          break;
        case 'published':
          r = Number(a.published) - Number(b.published);
          break;
      }
      if (r === 0) r = cmpLocale(a.title, b.title);
      return r * dir;
    });
    return filtered;
  }, [items, qn, sortDir, sortKey]);

  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [qn, sortDir, sortKey]);
  const pageRows = visible.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-[240px] flex-1">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Buscar
          </label>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Título, categoría, autor…"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/20"
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Ordenar por
            </label>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as typeof sortKey)}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/20"
            >
              <option value="publishedAt">Fecha</option>
              <option value="title">Título</option>
              <option value="category">Categoría</option>
              <option value="published">Publicada</option>
            </select>
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Orden
            </span>
            <button
              type="button"
              onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-900/40"
              aria-label={sortDir === 'asc' ? 'Orden ascendente' : 'Orden descendente'}
              title={sortDir === 'asc' ? 'Ascendente' : 'Descendente'}
            >
              {sortDir === 'asc' ? 'Asc' : 'Desc'}
            </button>
          </div>
        </div>
        <p className="text-sm text-zinc-400">
          {visible.length} de {items.length}
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Publicada</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((a) => (
              <tr key={a.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/40">
                <td className="px-4 py-3">
                  <p className="font-medium text-white">{a.title}</p>
                  {a.titleEn?.trim() ? (
                    <p className="mt-0.5 text-xs text-zinc-500">EN: {a.titleEn}</p>
                  ) : (
                    <p className="mt-0.5 text-xs text-zinc-600">Sin título EN</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span>{a.category}</span>
                  {a.categoryEn?.trim() ? (
                    <span className="mt-0.5 block text-xs text-zinc-500">EN: {a.categoryEn}</span>
                  ) : null}
                  {a.author?.trim() ? (
                    <span className="mt-1 block text-xs text-zinc-600">{a.author}</span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{a.published ? 'Sí' : 'No'}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/${secret}/press/${a.id}/edit`}
                    className="mr-3 text-blue-400 hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminPressDelete secret={secret} id={a.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {items.length === 0 ? (
          <p className="p-6 text-center text-zinc-500">No hay notas. Crea la primera.</p>
        ) : visible.length === 0 ? (
          <p className="p-6 text-center text-zinc-500">No hay resultados para esa búsqueda.</p>
        ) : null}
      </div>
      <AdminPager page={page} total={visible.length} onPage={setPage} />
    </div>
  );
}

