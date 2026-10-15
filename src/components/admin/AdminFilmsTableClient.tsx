'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import AdminFilmDelete from '@/components/admin/AdminFilmDelete';
import AdminPager, { ADMIN_PAGE_SIZE } from '@/components/admin/AdminPager';

type FilmRow = {
  id: string;
  title: string;
  subtitle: string | null;
  director: string;
  castText: string;
  year: number;
  published: boolean;
  bannerOrder: number | null;
};

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function AdminFilmsTableClient({
  secret,
  films,
}: {
  secret: string;
  films: FilmRow[];
}) {
  const [q, setQ] = useState('');
  const qn = normalize(q);

  const visible = useMemo(() => {
    const filtered = qn
      ? films.filter((f) => {
          const blob = normalize(
            [f.title, f.subtitle ?? '', f.director, f.castText].join(' '),
          );
          return blob.includes(qn);
        })
      : films.slice();

    filtered.sort((a, b) =>
      a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }),
    );

    return filtered;
  }, [films, qn]);

  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [qn]);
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
            placeholder="Título, director, reparto…"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/20"
          />
        </div>

        <p className="text-sm text-zinc-400">
          {visible.length} de {films.length}
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Año</th>
              <th className="px-4 py-3">Publicada</th>
              <th className="px-4 py-3">Banner</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((f) => (
              <tr key={f.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/40">
                <td className="px-4 py-3 font-medium text-white">
                  <div className="min-w-[260px]">
                    <div>{f.title}</div>
                    {f.subtitle?.trim() ? (
                      <div className="mt-0.5 text-xs text-zinc-500">{f.subtitle.trim()}</div>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3">{f.year}</td>
                <td className="px-4 py-3">{f.published ? 'Sí' : 'No'}</td>
                <td className="px-4 py-3">{f.bannerOrder ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/${secret}/films/${f.id}/edit`}
                    className="mr-3 text-blue-400 hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminFilmDelete secret={secret} id={f.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {films.length === 0 ? (
          <p className="p-6 text-center text-zinc-500">No hay películas. Crea la primera.</p>
        ) : visible.length === 0 ? (
          <p className="p-6 text-center text-zinc-500">No hay resultados para esa búsqueda.</p>
        ) : null}
      </div>
      <AdminPager page={page} total={visible.length} onPage={setPage} />
    </div>
  );
}

