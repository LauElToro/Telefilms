'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { HOME_SECTION_IDS, HOME_SECTION_LABELS } from '@/constants/homeSections';

type FilmRow = {
  id: string;
  title: string;
  subtitle: string | null;
  year: number;
  director: string;
  thumbnailUrl: string;
  backdropUrl: string;
  rating: string;
  duration: string;
  genresJson: string;
  description: string;
  castText: string;
  youtubeTrailerId: string | null;
  videoUrl: string | null;
  published: boolean;
  bannerOrder: number | null;
  homeSectionsJson: string;
};

type Props = { secret: string; filmId?: string };

export default function FilmEditorClient({ secret, filmId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(!!filmId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [director, setDirector] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [backdropUrl, setBackdropUrl] = useState('');
  const [rating, setRating] = useState('PG-13');
  const [duration, setDuration] = useState('');
  const [genres, setGenres] = useState('Drama');
  const [description, setDescription] = useState('');
  const [castText, setCastText] = useState('');
  const [youtubeTrailerId, setYoutubeTrailerId] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [bannerOrder, setBannerOrder] = useState('');
  const [homeSections, setHomeSections] = useState<string[]>([]);

  useEffect(() => {
    if (!filmId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/films/${filmId}`, {
          credentials: 'include',
        });
        if (!res.ok) {
          router.replace(`/admin/${secret}/films`);
          return;
        }
        const { item } = (await res.json()) as { item: FilmRow };
        if (cancelled) return;
        setTitle(item.title);
        setSubtitle(item.subtitle ?? '');
        setYear(String(item.year));
        setDirector(item.director);
        setThumbnailUrl(item.thumbnailUrl);
        setBackdropUrl(item.backdropUrl);
        setRating(item.rating);
        setDuration(item.duration);
        try {
          const g = JSON.parse(item.genresJson) as string[];
          setGenres(Array.isArray(g) ? g.join(', ') : '');
        } catch {
          setGenres('');
        }
        setDescription(item.description);
        setCastText(item.castText ?? '');
        setYoutubeTrailerId(item.youtubeTrailerId ?? '');
        setVideoUrl(item.videoUrl ?? '');
        setPublished(item.published);
        setBannerOrder(item.bannerOrder != null ? String(item.bannerOrder) : '');
        try {
          const hs = JSON.parse(item.homeSectionsJson || '[]') as unknown;
          setHomeSections(
            Array.isArray(hs) ? hs.filter((x): x is string => typeof x === 'string') : [],
          );
        } catch {
          setHomeSections([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filmId, secret, router]);

  async function upload(kind: 'image' | 'video', file: File | null, setter: (u: string) => void) {
    if (!file) return;
    setMsg(null);
    const fd = new FormData();
    fd.set('file', file);
    fd.set('kind', kind);
    fd.set('prefix', kind === 'video' ? 'films/video' : 'films/img');
    const res = await fetch(`/api/admin/${secret}/upload`, {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok) {
      setMsg(j.error ?? 'Error al subir');
      return;
    }
    if (j.url) setter(j.url);
  }

  async function remove() {
    if (!filmId || !window.confirm('¿Eliminar esta película de forma permanente?')) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/films/${filmId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        setMsg('No se pudo eliminar');
        setSaving(false);
        return;
      }
      router.push(`/admin/${secret}/films`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    const genreList = genres
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const y = Math.round(Number(year));
    const yearNorm = Number.isFinite(y) ? Math.min(2100, Math.max(1000, y)) : new Date().getFullYear();
    const payload = {
      title,
      subtitle: subtitle || undefined,
      year: yearNorm,
      director,
      thumbnailUrl,
      backdropUrl,
      rating,
      duration,
      genres: genreList,
      description,
      castText,
      youtubeTrailerId: youtubeTrailerId || undefined,
      videoUrl: videoUrl || undefined,
      published,
      bannerOrder: bannerOrder === '' ? null : Number(bannerOrder),
      homeSections,
    };

    const url = filmId
      ? `/api/admin/${secret}/films/${filmId}`
      : `/api/admin/${secret}/films`;
    const res = await fetch(url, {
      method: filmId ? 'PATCH' : 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setMsg(j.error ?? 'Error al guardar');
      setSaving(false);
      return;
    }
    router.push(`/admin/${secret}/films`);
    router.refresh();
    setSaving(false);
  }

  if (loading) return <p className="text-zinc-500">Cargando ficha…</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold text-white">{filmId ? 'Editar película' : 'Nueva película'}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-zinc-400">Título</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Subtítulo</span>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Año (solo año)</span>
          <input
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
            type="text"
            inputMode="numeric"
            pattern="[0-9]{4}"
            placeholder="2024"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Director</span>
          <input
            value={director}
            onChange={(e) => setDirector(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">URL portada (poster)</span>
          <input
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
          />
          <input
            type="file"
            accept="image/*"
            className="mt-2 text-xs text-zinc-500"
            onChange={(e) => void upload('image', e.target.files?.[0] ?? null, setThumbnailUrl)}
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">URL fondo (backdrop)</span>
          <input
            value={backdropUrl}
            onChange={(e) => setBackdropUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
          />
          <input
            type="file"
            accept="image/*"
            className="mt-2 text-xs text-zinc-500"
            onChange={(e) => void upload('image', e.target.files?.[0] ?? null, setBackdropUrl)}
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Clasificación</span>
          <input
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Duración</span>
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Géneros (coma)</span>
          <input
            value={genres}
            onChange={(e) => setGenres(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Sinopsis</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Reparto</span>
          <textarea
            value={castText}
            onChange={(e) => setCastText(e.target.value)}
            rows={3}
            placeholder="Ej.: Actor A, Actor B, Actor C"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">YouTube (id, opcional si usás URL abajo)</span>
          <input
            value={youtubeTrailerId}
            onChange={(e) => setYoutubeTrailerId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">URL de vídeo (Blob) o enlace completo de YouTube (watch / youtu.be)</span>
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
          />
          <input
            type="file"
            accept="video/*"
            className="mt-2 text-xs text-zinc-500"
            onChange={(e) => void upload('video', e.target.files?.[0] ?? null, setVideoUrl)}
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Orden en banner (vacío = no)</span>
          <input
            value={bannerOrder}
            onChange={(e) => setBannerOrder(e.target.value)}
            type="number"
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          <span className="text-zinc-300">Publicada (visible en la web)</span>
        </label>
        <div className="sm:col-span-2">
          <span className="text-zinc-400 text-sm">Filas en la home</span>
          <p className="mt-1 text-xs text-zinc-500">
            Si no marcás ninguna, el sitio reparte el catálogo automáticamente en cada fila.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {HOME_SECTION_IDS.map((id) => (
              <label key={id} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={homeSections.includes(id)}
                  onChange={() =>
                    setHomeSections((prev) =>
                      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
                    )
                  }
                />
                <span>{HOME_SECTION_LABELS[id]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {msg ? <p className="text-sm text-red-400">{msg}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        {filmId ? (
          <button
            type="button"
            onClick={() => void remove()}
            disabled={saving}
            className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-2 text-sm text-red-200 hover:bg-red-950/70 disabled:opacity-50"
          >
            Eliminar
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => router.push(`/admin/${secret}/films`)}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
