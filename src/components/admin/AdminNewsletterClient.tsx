'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Globe2, Inbox, Loader2, Mail, Search, Trash2, Users } from 'lucide-react';
import AdminPager from '@/components/admin/AdminPager';
import { EmptyState, Notice, PageHeader, StatCard, cx, ui } from '@/components/admin/ui';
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

const nf = new Intl.NumberFormat('es-AR');
const dateFmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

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
    if (!window.confirm(`¿Eliminar ${lead.email} de la lista?`)) return;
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
  const top = data?.countries.slice().sort((a, b) => b.count - a.count)[0];

  const chip = (on: boolean) =>
    cx(
      'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
      on ? 'border-adm-accent bg-adm-accent text-white' : 'border-adm-line-strong text-adm-muted hover:border-adm-accent/40 hover:text-adm-fg',
    );

  return (
    <div>
      <PageHeader
        title="Newsletter"
        subtitle="Personas que se suscribieron desde el sitio. Podés filtrar por país y exportar a Excel."
        actions={
          <a href={`/api/admin/${secret}/newsletter?${params({ format: 'csv' })}`} className={ui.btnPrimary}>
            <Download className="h-4 w-4" />
            Exportar CSV{data ? ` · ${nf.format(data.total)}` : ''}
          </a>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Contactos" value={nf.format(totalAll)} icon={Users} tone="accent" hint="en tu alcance" />
        <StatCard label="Países" value={nf.format(data?.countries.length ?? 0)} icon={Globe2} />
        <StatCard
          label="País con más contactos"
          value={top ? countryLabel(top.country) : '—'}
          hint={top ? `${nf.format(top.count)} contactos` : undefined}
          icon={Mail}
        />
      </div>

      {err ? (
        <div className="mb-4">
          <Notice tone="danger" title={err} />
        </div>
      ) : null}

      <div className={cx(ui.card, 'overflow-hidden')}>
        <div className="space-y-3 border-b border-adm-line p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por email o nombre…"
              className={cx(ui.input, 'pl-9 pr-9')}
              aria-label="Buscar contactos"
            />
            {loading ? (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-adm-subtle" />
            ) : null}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => {
                setCountry('');
                setPage(1);
              }}
              className={chip(!country)}
            >
              Todos <span className="tabular-nums opacity-75">{nf.format(totalAll)}</span>
            </button>
            {data?.countries.map((c) => (
              <button
                key={c.country}
                type="button"
                onClick={() => {
                  setCountry(c.country);
                  setPage(1);
                }}
                className={chip(country === c.country)}
              >
                {countryLabel(c.country)} <span className="tabular-nums opacity-75">{nf.format(c.count)}</span>
              </button>
            ))}
          </div>
        </div>

        {data && !data.items.length ? (
          <EmptyState icon={Inbox} title="Sin resultados" description="No hay contactos con ese filtro." className="m-4" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-adm-line">
                  {['Contacto', 'País', 'Edad', 'Alta', ''].map((h, i) => (
                    <th key={i} className={cx(ui.overline, 'px-4 py-2.5 font-bold', i === 4 && 'w-12')}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-adm-line">
                {data?.items.map((lead) => (
                  <tr key={lead.id} className="transition-colors hover:bg-adm-raised/50">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-adm-raised text-[11px] font-bold uppercase text-adm-muted">
                          {(lead.name || lead.email).slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-adm-fg">{lead.email}</p>
                          {lead.name ? <p className="truncate text-xs text-adm-muted">{lead.name}</p> : null}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-adm-muted">{countryLabel(lead.country)}</td>
                    <td className="px-4 py-2.5 tabular-nums text-adm-muted">{lead.age ?? '—'}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-adm-muted">
                      {dateFmt.format(new Date(lead.createdAt))}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => void remove(lead)}
                        className={cx(ui.iconBtn, 'h-8 w-8 hover:border-adm-danger/40 hover:text-adm-danger')}
                        aria-label={`Eliminar ${lead.email}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {!data && loading
                  ? Array.from({ length: 6 }, (_, i) => (
                      <tr key={i}>
                        <td colSpan={5} className="px-4 py-3">
                          <div className="h-8 animate-pulse rounded-[8px] bg-adm-raised" />
                        </td>
                      </tr>
                    ))
                  : null}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data ? (
        <div className="mt-4">
          <AdminPager page={page} total={data.total} pageSize={data.pageSize} onPage={setPage} />
        </div>
      ) : null}
    </div>
  );
}
