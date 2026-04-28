'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import AdminPressDelete from '@/components/admin/AdminPressDelete';

type PressRow = {
  id: string;
  title: string;
  titleEn: string;
  category: string;
  categoryEn: string;
  author: string;
  published: boolean;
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

  const visible = useMemo(() => {
    const filtered = qn
      ? items.filter((a) => {
          const blob = normalize(
            [a.title, a.titleEn, a.category, a.categoryEn, a.author].join(' '),
          );
          return blob.includes(qn);
        })
      : items.slice();

    filtered.sort((a, b) =>
      a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }),
    );
    return filtered;
  }, [items, qn]);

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
            {visible.map((a) => (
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
    </div>
  );
}

