'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, GripVertical, Loader2 } from 'lucide-react';
import Link from 'next/link';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';

export type BannerFilmRow = {
  id: string;
  title: string;
  year: number;
  thumbnailUrl: string;
  published: boolean;
  bannerOrder: number | null;
};

export type HomeBannerRow = {
  id: string;
  imageUrl: string;
  videoUrl: string | null;
  linkUrl: string;
  title: string;
  subtitle: string;
  year: number | null;
  published: boolean;
  bannerOrder: number | null;
};

type Props = {
  secret: string;
  region: 'LATAM' | 'EU';
  films: BannerFilmRow[];
  banners: HomeBannerRow[];
};

function reorder<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [removed] = next.splice(from, 1);
  next.splice(to, 0, removed);
  return next;
}

export default function AdminBannerPickerClient({ secret, region, films, banners }: Props) {
  const router = useRouter();
  const [localBanners, setLocalBanners] = useState<Props['banners']>(banners);
  const [adding, setAdding] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newPublishFrom, setNewPublishFrom] = useState('');
  const [newPublishTo, setNewPublishTo] = useState('');
  const publishedFilms = useMemo(
    () => films.filter((f) => f.published).sort((a, b) => a.title.localeCompare(b.title)),
    [films],
  );

  const initialIds = useMemo(() => {
    const withOrder = films
      .filter((f) => f.bannerOrder != null && f.published)
      .sort((a, b) => (a.bannerOrder ?? 0) - (b.bannerOrder ?? 0))
      .map((f) => `film:${f.id}`);
    const bannerOrder = localBanners
      .filter((b) => b.bannerOrder != null && b.published)
      .sort((a, b) => (a.bannerOrder ?? 0) - (b.bannerOrder ?? 0))
      .map((b) => `banner:${b.id}`);
    return [...withOrder, ...bannerOrder].sort((a, b) => {
      const oa = a.startsWith('film:')
        ? (films.find((f) => `film:${f.id}` === a)?.bannerOrder ?? 999)
        : (localBanners.find((x) => `banner:${x.id}` === a)?.bannerOrder ?? 999);
      const ob = b.startsWith('film:')
        ? (films.find((f) => `film:${f.id}` === b)?.bannerOrder ?? 999)
        : (localBanners.find((x) => `banner:${x.id}` === b)?.bannerOrder ?? 999);
      return oa - ob;
    });
  }, [films, localBanners]);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editLinkUrl, setEditLinkUrl] = useState('');
  const qn = q
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  const dragPayload = 'application/x-telefilms-banner-index';

  const selectedEntries = useMemo(() => {
    return selectedIds
      .map((raw) => {
        if (raw.startsWith('film:')) {
          const id = raw.slice('film:'.length);
          const film = films.find((f) => f.id === id);
          return film ? ({ kind: 'film' as const, id: raw, film }) : null;
        }
        if (raw.startsWith('banner:')) {
          const id = raw.slice('banner:'.length);
          const banner = localBanners.find((b) => b.id === id);
          return banner ? ({ kind: 'banner' as const, id: raw, banner }) : null;
        }
        return null;
      })
      .filter(Boolean) as Array<
      | { kind: 'film'; id: string; film: BannerFilmRow }
      | { kind: 'banner'; id: string; banner: Props['banners'][number] }
    >;
  }, [selectedIds, films, localBanners]);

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
        body: JSON.stringify({ ids: selectedIds, region }),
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
  }, [secret, selectedIds, region, router]);

  const atMax = selectedIds.length >= 5;
  const visibleFilms = useMemo(() => {
    if (!qn) return publishedFilms;
    return publishedFilms.filter((f) => f.title.toLowerCase().includes(qn));
  }, [publishedFilms, qn]);
  const visibleBanners = useMemo(() => {
    const list = localBanners.filter((b) => b.published);
    if (!qn) return list;
    return list.filter(
      (b) =>
        `banner-${b.id}`.toLowerCase().includes(qn) ||
        (b.linkUrl ?? '').toLowerCase().includes(qn),
    );
  }, [localBanners, qn]);

  const createBanner = useCallback(async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/home-banners`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          region,
          imageUrl: newImageUrl,
          videoUrl: newVideoUrl,
          linkUrl: newLinkUrl,
          title: newTitle,
          subtitle: newSubtitle,
          year: newYear,
          publishFrom: newPublishFrom || null,
          publishTo: newPublishTo || null,
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; item?: Props['banners'][number] };
      if (!res.ok || !j.item) {
        setMsg(j.error ?? 'No se pudo crear el banner');
        return;
      }
      setLocalBanners((prev) => [j.item!, ...prev]);
      setNewImageUrl('');
      setNewVideoUrl('');
      setNewLinkUrl('');
      setNewTitle('');
      setNewSubtitle('');
      setNewYear('');
      setNewPublishFrom('');
      setNewPublishTo('');
      setAdding(false);
    } finally {
      setSaving(false);
    }
  }, [secret, region, newImageUrl, newVideoUrl, newLinkUrl, newTitle, newSubtitle, newYear, newPublishFrom, newPublishTo]);

  const startEdit = (b: Props['banners'][number]) => {
    setMsg(null);
    setEditId(b.id);
    setEditImageUrl(b.imageUrl ?? '');
    setEditVideoUrl(b.videoUrl ?? '');
    setEditTitle(b.title ?? '');
    setEditSubtitle(b.subtitle ?? '');
    setEditYear(b.year == null ? '' : String(b.year));
    setEditLinkUrl(b.linkUrl ?? '');
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditImageUrl('');
    setEditVideoUrl('');
    setEditTitle('');
    setEditSubtitle('');
    setEditYear('');
    setEditLinkUrl('');
  };

  const saveEdit = useCallback(async () => {
    if (!editId) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/home-banners`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editId,
          imageUrl: editImageUrl,
          videoUrl: editVideoUrl,
          title: editTitle,
          subtitle: editSubtitle,
          year: editYear,
          linkUrl: editLinkUrl,
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; item?: Props['banners'][number] };
      if (!res.ok || !j.item) {
        setMsg(j.error ?? 'No se pudo guardar el banner');
        return;
      }
      setLocalBanners((prev) => prev.map((x) => (x.id === editId ? j.item! : x)));
      cancelEdit();
    } finally {
      setSaving(false);
    }
  }, [secret, editId, editImageUrl, editVideoUrl, editTitle, editSubtitle, editYear, editLinkUrl]);

  const deleteBanner = useCallback(async (id: string) => {
    const ok = window.confirm('¿Eliminar este banner? Esta acción no se puede deshacer.');
    if (!ok) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/home-banners?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; ok?: boolean };
      if (!res.ok) {
        setMsg(j.error ?? 'No se pudo borrar el banner');
        return;
      }
      setLocalBanners((prev) => prev.filter((b) => b.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== `banner:${id}`));
      if (editId === id) cancelEdit();
    } finally {
      setSaving(false);
    }
  }, [secret, editId]);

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
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="rounded-lg border border-zinc-600 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-brand-blue/50 hover:bg-zinc-800"
          >
            Agregar banner
          </button>
        </div>
      </div>

      {adding ? (
        <section className="rounded-xl border border-zinc-800 bg-zinc-950/30 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Nuevo banner</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Imagen obligatoria. El vídeo es opcional: si lo cargás, se reproduce solo, en silencio y en bucle
            sobre la imagen. Título / subtítulo / año opcionales: si quedan vacíos, no se muestran en el carrusel.
          </p>
          <div className="mt-4 grid gap-5">
            <AdminImageUploadOrUrl
              key="home-banner-new"
              secret={secret}
              blobPrefix="banners/img"
              label="Imagen del banner"
              hint="Ideal: 16:9 o más ancho. Se optimiza a WebP al subir."
              idealKind="banner"
              value={newImageUrl}
              onValueChange={setNewImageUrl}
              setMsg={setMsg}
              previewAspect="wide"
            />
            <AdminVideoUrlOrUpload
              key="home-banner-new-video"
              secret={secret}
              blobPrefix="banners/video"
              label="Vídeo del banner (opcional)"
              hint="Si lo cargás, el carrusel lo reproduce en bucle, sin sonido y sin controles, como un fondo. La imagen queda de póster mientras carga. MP4 o WebM recomendado; también acepta YouTube."
              value={newVideoUrl}
              onValueChange={setNewVideoUrl}
              setMsg={setMsg}
            />
            <div className="grid gap-4 md:grid-cols-3">
              <label className="block md:col-span-2">
                <span className="text-xs font-medium text-zinc-400">Título (opcional)</span>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Título del banner"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-zinc-400">Año (opcional)</span>
                <input
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  placeholder="2025"
                  inputMode="numeric"
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs font-medium text-zinc-400">Subtítulo (opcional)</span>
              <input
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Subtítulo del banner"
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-zinc-400">Link (opcional)</span>
              <input
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                placeholder="https://…"
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
              />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-zinc-400">Visible desde</span>
                <input
                  type="datetime-local"
                  value={newPublishFrom}
                  onChange={(e) => setNewPublishFrom(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-zinc-400">Visible hasta</span>
                <input
                  type="datetime-local"
                  value={newPublishTo}
                  onChange={(e) => setNewPublishTo(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving || !newImageUrl.trim()}
                onClick={() => void createBanner()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                Guardar banner
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setAdding(false);
                  setNewImageUrl('');
                  setNewVideoUrl('');
                  setNewLinkUrl('');
                  setNewTitle('');
                  setNewSubtitle('');
                  setNewYear('');
                }}
                className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </section>
      ) : null}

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

        {selectedEntries.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 py-10 text-center text-sm text-zinc-500">
            Todavía no hay títulos seleccionados. Marcá hasta cinco en la lista de abajo.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {selectedEntries.map((entry: any, index) => (
              <li
                key={entry.id}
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
                  src={entry.kind === 'film' ? entry.film.thumbnailUrl : entry.banner.imageUrl}
                  alt=""
                  className="h-12 w-8 shrink-0 rounded object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">
                    {entry.kind === 'film' ? entry.film.title : 'Banner (personalizado)'}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {entry.kind === 'film'
                      ? entry.film.year
                      : [
                          entry.banner.videoUrl?.trim() ? 'Vídeo en bucle' : null,
                          entry.banner.linkUrl?.trim() ? 'Con link' : 'Sin link',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                  </p>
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
                    disabled={index >= selectedEntries.length - 1 || saving}
                    onClick={() => move(index, 1)}
                    className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(entry.id)}
                    className="ml-1 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-200 transition-colors hover:border-red-400/60 hover:bg-red-600/20 hover:text-red-50"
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
          Banners personalizados
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          {atMax
            ? 'Ya elegiste 5 ítems. Quitá uno del bloque de arriba para agregar otro.'
            : 'Marcá los banners que querés incluir en el carrusel.'}
        </p>
        <div className="mt-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre de film o banner…"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-brand-blue/60 focus:ring-2 focus:ring-brand-blue/20"
          />
        </div>
        <ul className="mt-4 divide-y divide-zinc-800/80">
          {visibleBanners.length === 0 ? (
            <li className="py-6 text-center text-sm text-zinc-500">
              No hay banners personalizados (o no coinciden con la búsqueda).
            </li>
          ) : (
            visibleBanners.map((b) => {
              const key = `banner:${b.id}`;
              const checked = selectedIds.includes(key);
              const disabled = !checked && atMax;
              const isEditing = editId === b.id;
              return (
                <li key={b.id} className={`flex items-center gap-4 py-3 ${disabled ? 'opacity-45' : ''}`}>
                  <label className={`flex min-w-0 flex-1 items-center gap-4 ${isEditing ? '' : 'cursor-pointer'}`}>
                    {!isEditing ? (
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled || saving}
                        onChange={() => toggle(key)}
                        className="h-4 w-4 shrink-0 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
                      />
                    ) : null}
                    <img
                      src={b.imageUrl}
                      alt=""
                      className="h-14 w-24 shrink-0 rounded object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-white">
                        {(b.title ?? '').trim() ? b.title : `Banner ${b.id.slice(0, 6)}`}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {b.year != null ? `${b.year} · ` : ''}
                        {b.videoUrl?.trim() ? 'Vídeo en bucle · ' : ''}
                        {b.linkUrl?.trim() ? 'Con link' : 'Sin link'}
                      </span>
                    </span>
                  </label>
                  {!isEditing ? (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => startEdit(b)}
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void deleteBanner(b.id)}
                        className="rounded-lg border border-red-500/45 bg-red-600/20 px-3 py-1.5 text-xs font-semibold text-red-100 transition-colors hover:border-red-400/70 hover:bg-red-600/35 hover:text-white disabled:opacity-50"
                      >
                        Borrar
                      </button>
                    </div>
                  ) : null}
                  {!isEditing && checked ? (
                    <span className="shrink-0 rounded-full bg-brand-blue/20 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                      #{selectedIds.indexOf(key) + 1}
                    </span>
                  ) : null}
                  {isEditing ? (
                    <div className="w-full basis-full rounded-xl border border-zinc-800 bg-zinc-950/30 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                            Editar banner
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            Si dejás título/subtítulo/año vacío, no se muestra en el carrusel.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-5">
                        <AdminImageUploadOrUrl
                          key={`home-banner-edit-${editId}`}
                          secret={secret}
                          blobPrefix="banners/img"
                          label="Imagen del banner"
                          hint="Ideal: 16:9 o más ancho. Se optimiza a WebP al subir."
                          idealKind="banner"
                          value={editImageUrl}
                          onValueChange={setEditImageUrl}
                          setMsg={setMsg}
                          previewAspect="wide"
                        />
                        <AdminVideoUrlOrUpload
                          key={`home-banner-edit-video-${editId}`}
                          secret={secret}
                          blobPrefix="banners/video"
                          label="Vídeo del banner (opcional)"
                          hint="Si lo cargás, el carrusel lo reproduce en bucle, sin sonido y sin controles. La imagen queda de póster mientras carga. Dejalo vacío para mostrar solo la imagen."
                          value={editVideoUrl}
                          onValueChange={setEditVideoUrl}
                          setMsg={setMsg}
                        />

                        <div className="grid gap-4 md:grid-cols-3">
                          <label className="block md:col-span-2">
                            <span className="text-xs font-medium text-zinc-400">Título (opcional)</span>
                            <input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Título del banner"
                              className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
                            />
                          </label>
                          <label className="block">
                            <span className="text-xs font-medium text-zinc-400">Año (opcional)</span>
                            <input
                              value={editYear}
                              onChange={(e) => setEditYear(e.target.value)}
                              placeholder="2025"
                              inputMode="numeric"
                              className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
                            />
                          </label>
                        </div>

                        <label className="block">
                          <span className="text-xs font-medium text-zinc-400">Subtítulo (opcional)</span>
                          <input
                            value={editSubtitle}
                            onChange={(e) => setEditSubtitle(e.target.value)}
                            placeholder="Subtítulo del banner"
                            className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
                          />
                        </label>

                        <label className="block">
                          <span className="text-xs font-medium text-zinc-400">Link (opcional)</span>
                          <input
                            value={editLinkUrl}
                            onChange={(e) => setEditLinkUrl(e.target.value)}
                            placeholder="https://…"
                            className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
                          />
                        </label>

                        <div className="flex flex-wrap gap-3 border-t border-zinc-800 pt-4">
                          <button
                            type="button"
                            disabled={saving || !editImageUrl.trim()}
                            onClick={() => void saveEdit()}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={cancelEdit}
                            className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>

        <div className="mt-6 border-t border-zinc-800 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Películas publicadas
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            {atMax
              ? 'Ya elegiste 5 ítems. Quitá uno del bloque de arriba para agregar otro.'
              : 'Marcá las que querés incluir en el carrusel.'}
          </p>
          <ul className="mt-3 divide-y divide-zinc-800/80">
            {visibleFilms.length === 0 ? (
              <li className="py-8 text-center text-sm text-zinc-500">
                No hay películas publicadas. Publicá al menos una desde “Editar”.
              </li>
            ) : (
              visibleFilms.map((f) => {
                const key = `film:${f.id}`;
                const checked = selectedIds.includes(key);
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
                        onChange={() => toggle(key)}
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
                        #{selectedIds.indexOf(key) + 1}
                      </span>
                    ) : null}
                  </li>
                );
              })
            )}
          </ul>
        </div>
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
