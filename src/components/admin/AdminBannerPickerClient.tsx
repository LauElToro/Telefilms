'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, GripVertical, Loader2 } from 'lucide-react';
import Link from 'next/link';

export type BannerFilmRow = {
  id: string;
  title: string;
  year: number;
  thumbnailUrl: string;
  published: boolean;
  bannerOrder: number | null;
};

type Props = {
  secret: string;
  films: BannerFilmRow[];
};

function reorder<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [removed] = next.splice(from, 1);
  next.splice(to, 0, removed);
  return next;
}

export default function AdminBannerPickerClient({ secret, films }: Props) {
  const router = useRouter();
  const publishedFilms = useMemo(
    () => films.filter((f) => f.published).sort((a, b) => a.title.localeCompare(b.title)),
    [films],
  );

  const initialIds = useMemo(() => {
    const withOrder = films
      .filter((f) => f.bannerOrder != null && f.published)
      .sort((a, b) => (a.bannerOrder ?? 0) - (b.bannerOrder ?? 0))
      .map((f) => f.id);
    return withOrder;
  }, [films]);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const dragPayload = 'application/x-telefilms-banner-index';

  const selectedFilms = useMemo(
    () => selectedIds.map((id) => films.find((f) => f.id === id)).filter(Boolean) as BannerFilmRow[],
    [selectedIds, films],
  );

  const toggle = (id: string) => {
    setMsg(null);
    setSelectedIds((prev) => {
      const i = prev.indexOf(id);
      if (i >= 0) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const move = (index: number, dir: -1 | 1) => {
    setSelectedIds((prev) => {
      const next = index + dir;
      if (next < 0 || next >= prev.length) return prev;
      return reorder(prev, index, next);
    });
  };

  const onDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData(dragPayload, String(index));
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  const onDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData(dragPayload);
    const from = raw === '' ? NaN : Number.parseInt(raw, 10);
    if (!Number.isFinite(from) || from === index) return;
    setSelectedIds((prev) => {
      if (from < 0 || from >= prev.length) return prev;
      return reorder(prev, from, index);
    });
  };

  const clearAll = () => {
    setMsg(null);
    setSelectedIds([]);
  };

  const save = useCallback(async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/films/banner-order`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg(j.error ?? 'No se pudo guardar');
        return;
      }
      router.push(`/admin/${secret}/films`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }, [secret, selectedIds, router]);

  const atMax = selectedIds.length >= 5;

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href={`/admin/${secret}/films`}
            className="text-sm text-zinc-400 hover:text-white"
          >
            ← Volver a películas
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-white">Carrusel principal (banner)</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            Elegí hasta <strong className="text-zinc-200">5 películas publicadas</strong>. El número es el orden
            en el carrusel de la home: <strong className="text-zinc-200">1</strong> se muestra primero. Podés
            reordenar con los botones o arrastrando.
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Orden en el banner ({selectedIds.length}/5)
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={clearAll}
              disabled={saving || selectedIds.length === 0}
              className="rounded-lg border border-zinc-600 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
            >
              Quitar todas
            </button>
          </div>
        </div>

        {selectedFilms.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 py-10 text-center text-sm text-zinc-500">
            Todavía no hay títulos seleccionados. Marcá hasta cinco en la lista de abajo.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {selectedFilms.map((f, index) => (
              <li
                key={f.id}
                draggable
                onDragStart={(e) => onDragStart(e, index)}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, index)}
                className="flex items-center gap-3 rounded-lg border border-zinc-700/80 bg-zinc-900/60 py-2 pl-2 pr-3 transition-colors hover:border-zinc-600"
              >
                <span
                  className="flex cursor-grab touch-none items-center px-1 text-zinc-500 active:cursor-grabbing"
                  title="Arrastrá para reordenar"
                  aria-hidden
                >
                  <GripVertical className="h-5 w-5" />
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-blue/90 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <img
                  src={f.thumbnailUrl}
                  alt=""
                  className="h-12 w-8 shrink-0 rounded object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{f.title}</p>
                  <p className="text-xs text-zinc-500">{f.year}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Subir una posición"
                    disabled={index === 0 || saving}
                    onClick={() => move(index, -1)}
                    className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30"
                  >
                    <ChevronUp className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bajar una posición"
                    disabled={index >= selectedFilms.length - 1 || saving}
                    onClick={() => move(index, 1)}
                    className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(f.id)}
                    className="ml-1 rounded px-2 py-1 text-xs font-medium text-red-300 hover:bg-red-950/50"
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-950/30 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Películas publicadas
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          {atMax
            ? 'Ya elegiste 5 títulos. Quitá uno del bloque de arriba para agregar otro.'
            : 'Marcá las que querés incluir en el carrusel.'}
        </p>
        <ul className="mt-4 divide-y divide-zinc-800/80">
          {publishedFilms.length === 0 ? (
            <li className="py-8 text-center text-sm text-zinc-500">
              No hay películas publicadas. Publicá al menos una desde “Editar”.
            </li>
          ) : (
            publishedFilms.map((f) => {
              const checked = selectedIds.includes(f.id);
              const disabled = !checked && atMax;
              return (
                <li
                  key={f.id}
                  className={`flex items-center gap-4 py-3 ${disabled ? 'opacity-45' : ''}`}
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-4">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled || saving}
                      onChange={() => toggle(f.id)}
                      className="h-4 w-4 shrink-0 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
                    />
                    <img
                      src={f.thumbnailUrl}
                      alt=""
                      className="h-14 w-10 shrink-0 rounded object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-white">{f.title}</span>
                      <span className="text-xs text-zinc-500">{f.year}</span>
                    </span>
                  </label>
                  {checked ? (
                    <span className="shrink-0 rounded-full bg-brand-blue/20 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                      #{selectedIds.indexOf(f.id) + 1}
                    </span>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      </section>

      {msg ? <p className="text-sm text-red-400">{msg}</p> : null}

      <div className="flex flex-wrap gap-3 border-t border-zinc-800 pt-6">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          {saving ? 'Guardando…' : 'Guardar carrusel'}
        </button>
        <Link
          href={`/admin/${secret}/films`}
          className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Cancelar
        </Link>
      </div>
    </div>
  );
}
