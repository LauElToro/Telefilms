'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { COUNTRY_LABELS, type CountryCode } from '@/lib/countries';

type Lead = { id: string; name: string; email: string; country: string; age: number | null; createdAt: string };
type Resp = {
  items: Lead[];
  total: number;
  page: number;
  pageSize: number;
  countries: { country: string; count: number }[];
};

const EXTRA_LABELS: Record<string, string> = { BR: 'Brasil' };

function countryLabel(code: string): string {
  return COUNTRY_LABELS[code as CountryCode] ?? EXTRA_LABELS[code] ?? code;
}

export default function AdminNewsletterClient({ secret }: { secret: string }) {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Resp | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setQuery(q.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [q]);

  const params = useCallback(
    (extra: Record<string, string> = {}) => {
      const p = new URLSearchParams({ ...(query ? { q: query } : {}), ...(country ? { country } : {}), ...extra });
      return p.toString();
    },
    [query, country],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/${secret}/newsletter?${params({ page: String(page) })}`, {
        credentials: 'include',
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? 'load');
      setData(j as Resp);
    } catch (e) {
      setErr(e instanceof Error && e.message === 'forbidden' ? 'No tenés acceso a este módulo.' : 'No se pudo cargar.');
    } finally {
      setLoading(false);
    }
  }, [secret, params, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(lead: Lead) {
    if (!window.confirm(`¿Eliminar ${lead.email}?`)) return;
    const res = await fetch(`/api/admin/${secret}/newsletter?id=${encodeURIComponent(lead.id)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) {
      setErr('No se pudo eliminar.');
      return;
    }
    await load();
  }

  const totalAll = data?.countries.reduce((n, c) => n + c.count, 0) ?? 0;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const input =
    'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setCountry('');
            setPage(1);
          }}
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${
            !country ? 'bg-white text-black' : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          Todos · {totalAll.toLocaleString('es')}
        </button>
        {data?.countries.map((c) => (
          <button
            key={c.country}
            type="button"
            onClick={() => {
              setCountry(c.country);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              country === c.country ? 'bg-white text-black' : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            {countryLabel(c.country)} · {c.count.toLocaleString('es')}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por email o nombre…"
            className={`${input} pl-9`}
            aria-label="Buscar contactos"
          />
        </label>
        <a
          href={`/api/admin/${secret}/newsletter?${params({ format: 'csv' })}`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          <Download className="h-4 w-4" />
          Exportar CSV{data ? ` (${data.total.toLocaleString('es')})` : ''}
        </a>
      </div>

      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">País</th>
              <th className="px-4 py-3">Edad</th>
              <th className="px-4 py-3">Alta</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {data?.items.map((lead) => (
              <tr key={lead.id} className="text-zinc-300 hover:bg-zinc-900/40">
                <td className="px-4 py-2.5 font-medium text-white">{lead.email}</td>
                <td className="px-4 py-2.5">{lead.name}</td>
                <td className="px-4 py-2.5">{countryLabel(lead.country)}</td>
                <td className="px-4 py-2.5 tabular-nums">{lead.age ?? '—'}</td>
                <td className="px-4 py-2.5 tabular-nums text-zinc-500">
                  {new Date(lead.createdAt).toLocaleDateString('es')}
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => void remove(lead)}
                    className="rounded p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                    aria-label={`Eliminar ${lead.email}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {data && !data.items.length ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  Sin resultados.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>
          {loading ? 'Cargando…' : data ? `${data.total.toLocaleString('es')} contactos · página ${page} de ${pages}` : ''}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
