'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Loader2, MapPin, Plus, RotateCcw, Save, Ticket, X } from 'lucide-react';
import { Badge, Card, Notice, PageHeader, cx, ui } from '@/components/admin/ui';
import { isCountryCode } from '@/lib/countries';
import { CINEMA_SUGGESTIONS, normalizeTicketUrl, type TicketLink } from '@/lib/tickets';

type CountryOption = { code: string; label: string };

type Row = TicketLink & { key: number };

let rowKey = 0;
const toRows = (links: TicketLink[]): Row[] => links.map((link) => ({ ...link, key: ++rowKey }));

type Props = {
  secret: string;
  countries: CountryOption[];
  initialCountry: string;
  initialCinemas: TicketLink[];
  initialDefaults: TicketLink[];
  initialCustomized: boolean;
};

export default function CinemasClient({
  secret,
  countries,
  initialCountry,
  initialCinemas,
  initialDefaults,
  initialCustomized,
}: Props) {
  const [country, setCountry] = useState(initialCountry);
  const [rows, setRows] = useState<Row[]>(() => toRows(initialCinemas));
  const [defaults, setDefaults] = useState<TicketLink[]>(initialDefaults);
  const [customized, setCustomized] = useState(initialCustomized);
  const [saved, setSaved] = useState(() => JSON.stringify(initialCinemas));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const locked = countries.length === 1;
  const label = countries.find((c) => c.code === country)?.label ?? country;
  const snapshot = useMemo(() => JSON.stringify(rows.map(({ name, url }) => ({ name, url }))), [rows]);
  const dirty = snapshot !== saved;

  const suggestions = isCountryCode(country) ? CINEMA_SUGGESTIONS[country] : [];
  const used = new Set(rows.map((r) => r.name.trim().toLowerCase()));
  const pending = suggestions.filter((name) => !used.has(name.toLowerCase()));

  function apply(data: { cinemas: TicketLink[]; defaults: TicketLink[]; customized: boolean }, nextCountry = country) {
    setCountry(nextCountry);
    setRows(toRows(data.cinemas));
    setDefaults(data.defaults);
    setCustomized(data.customized);
    setSaved(JSON.stringify(data.cinemas));
  }

  async function load(next: string) {
    if (dirty && !window.confirm('Hay cambios sin guardar. ¿Cambiar de país y descartarlos?')) return;
    setLoading(true);
    setError(null);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/cinemas?country=${next}`, { credentials: 'include' });
      const data = (await res.json()) as { cinemas?: TicketLink[]; defaults?: TicketLink[]; customized?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'No se pudo cargar este país.');
        return;
      }
      apply(
        {
          cinemas: data.cinemas ?? [],
          defaults: data.defaults ?? [],
          customized: Boolean(data.customized),
        },
        next,
      );
    } catch {
      setError('No se pudo cargar este país.');
    } finally {
      setLoading(false);
    }
  }

  function update(key: number, patch: Partial<TicketLink>) {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function move(key: number, dir: -1 | 1) {
    setRows((prev) => {
      const i = prev.findIndex((row) => row.key === key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(i, 1);
      next.splice(j, 0, item!);
      return next;
    });
  }

  async function save() {
    if (saving) return;
    setError(null);
    setMsg(null);
    const bad = rows.find((row) => (row.name.trim() || row.url.trim()) && (!row.name.trim() || !normalizeTicketUrl(row.url)));
    if (bad) {
      setError(`Revisá «${bad.name.trim() || 'sin nombre'}»: necesita nombre y un link válido.`);
      return;
    }
    const cinemas = rows
      .map((row) => ({ name: row.name.trim(), url: normalizeTicketUrl(row.url) ?? '' }))
      .filter((row) => row.name && row.url);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/${secret}/cinemas`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, cinemas }),
      });
      const data = (await res.json()) as { cinemas?: TicketLink[]; defaults?: TicketLink[]; customized?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'No se pudo guardar.');
        return;
      }
      apply({
        cinemas: data.cinemas ?? cinemas,
        defaults: data.defaults ?? defaults,
        customized: data.customized ?? true,
      });
      setMsg(`Listo. En las fichas de ${label} se ven estos cines.`);
    } catch {
      setError('No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }

  async function restore() {
    if (!window.confirm(`¿Volver a la lista inicial de ${label}? Se borran los cines guardados para ese país.`)) return;
    setSaving(true);
    setError(null);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/cinemas?country=${country}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = (await res.json()) as { cinemas?: TicketLink[]; defaults?: TicketLink[]; customized?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'No se pudo restaurar.');
        return;
      }
      apply({
        cinemas: data.cinemas ?? defaults,
        defaults: data.defaults ?? defaults,
        customized: Boolean(data.customized),
      });
      setMsg(`Se restauró la lista inicial de ${label}.`);
    } catch {
      setError('No se pudo restaurar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={<Badge tone="accent">{locked ? label : 'Por país'}</Badge>}
        title="Cines"
        subtitle="Cada país carga sus cadenas. Esas aparecen en todas las películas para quien entra desde ese país."
        actions={
          <>
            {customized ? (
              <button type="button" onClick={restore} disabled={saving || loading} className={ui.btnSecondary}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                Lista inicial
              </button>
            ) : null}
            <button type="button" onClick={save} disabled={saving || loading || !dirty} className={ui.btnPrimary}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
              Guardar
            </button>
          </>
        }
      />

      {error ? (
        <div className="mb-4">
          <Notice tone="danger" title="No se pudo completar">
            {error}
          </Notice>
        </div>
      ) : null}
      {msg ? (
        <div className="mb-4">
          <Notice tone="ok" title={msg} />
        </div>
      ) : null}

      <div className="space-y-4">
        <Card
          title={label}
          icon={MapPin}
          description={
            customized
              ? 'Lista propia de este país. Reemplaza la inicial en las fichas.'
              : defaults.length
                ? 'Todavía no se guardó nada: las fichas usan esta lista inicial.'
                : 'Este país no tiene lista inicial. Agregá los cines y guardá.'
          }
          actions={
            countries.length > 1 ? (
              <select
                value={country}
                onChange={(e) => load(e.target.value)}
                disabled={loading || saving}
                className={ui.selectInline}
                aria-label="País"
              >
                {countries.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : null
          }
        >
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-adm-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Cargando cines…
            </div>
          ) : rows.length ? (
            <ul className="space-y-2">
              {rows.map((row, index) => {
                const badUrl = row.url.trim() !== '' && !normalizeTicketUrl(row.url);
                const href = normalizeTicketUrl(row.url);
                return (
                  <li key={row.key} className="grid gap-2 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)_auto]">
                    <input
                      value={row.name}
                      onChange={(e) => update(row.key, { name: e.target.value })}
                      className={ui.input}
                      placeholder="Cine"
                      aria-label="Nombre del cine"
                    />
                    <input
                      value={row.url}
                      onChange={(e) => update(row.key, { url: e.target.value })}
                      className={cx(ui.input, badUrl && 'border-adm-danger')}
                      placeholder="https://…"
                      aria-label={`Link de ${row.name || 'el cine'}`}
                      inputMode="url"
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => move(row.key, -1)}
                        disabled={index === 0}
                        className={ui.iconBtn}
                        aria-label={`Subir ${row.name || 'cine'}`}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(row.key, 1)}
                        disabled={index === rows.length - 1}
                        className={ui.iconBtn}
                        aria-label={`Bajar ${row.name || 'cine'}`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>
                      {href ? (
                        <a href={href} target="_blank" rel="noopener noreferrer" className={ui.iconBtn} aria-label={`Abrir ${row.name || 'cine'}`}>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((item) => item.key !== row.key))}
                        className={ui.iconBtn}
                        aria-label={`Quitar ${row.name || 'cine'}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-adm-muted">Sin cines. En las fichas de {label} no va a aparecer «Compra tus boletos».</p>
          )}

          <div className="mt-4 flex flex-wrap gap-1.5">
            {pending.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setRows((prev) => [...prev, { name, url: '', key: ++rowKey }])}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-adm-line-strong px-3 text-xs font-semibold text-adm-muted transition-colors hover:border-adm-accent/40 hover:text-adm-fg"
              >
                <Plus className="h-3 w-3" />
                {name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setRows((prev) => [...prev, { name: '', url: '', key: ++rowKey }])}
              className="inline-flex h-7 items-center gap-1 rounded-full border border-dashed border-adm-line-strong px-3 text-xs font-semibold text-adm-muted hover:text-adm-fg"
            >
              <Plus className="h-3 w-3" />
              Otro cine
            </button>
          </div>
        </Card>

        <Notice icon={Ticket} title="Dónde se ven">
          Quien entra desde {label} ve estos cines en cada película. Si una ficha tiene links propios de esa película, esos
          reemplazan esta lista solo en esa ficha.
        </Notice>
      </div>
    </div>
  );
}
