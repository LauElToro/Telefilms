'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';

type FilmRow = {
  id: string;
  title: string;
  subtitle: string | null;
  year: number;
  director: string;
  thumbnailUrl: string;
  backdropUrl: string;
  genresJson: string;
  description: string;
  castText: string;
  videoUrl: string | null;
  published: boolean;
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
  const [genres, setGenres] = useState('Drama');
  const [description, setDescription] = useState('');
  const [castText, setCastText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [published, setPublished] = useState(true);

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
        try {
          const g = JSON.parse(item.genresJson) as string[];
          setGenres(Array.isArray(g) ? g.join(', ') : '');
        } catch {
          setGenres('');
        }
        setDescription(item.description);
        setCastText(item.castText ?? '');
        setVideoUrl(item.videoUrl ?? '');
        setPublished(item.published);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filmId, secret, router]);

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
      genres: genreList,
      description,
      castText,
      videoUrl: videoUrl || undefined,
      published,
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

  const fieldLabel = 'text-xs font-medium text-zinc-400';
  const fieldInput =
    'mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30';

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      <div>
        <h1 className="text-xl font-semibold text-white">
          {filmId ? 'Editar película' : 'Nueva película'}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Completá los datos y las imágenes. Podés pegar enlaces o subir archivos (no se mezclan: al cambiar de modo se limpia el otro).
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Datos generales</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={fieldLabel}>Título</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={fieldInput}
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Subtítulo</span>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={fieldInput}
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Año (solo año)</span>
            <input
              value={year}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
              type="text"
              inputMode="numeric"
              pattern="[0-9]{4}"
              placeholder="2024"
              className={fieldInput}
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Director</span>
            <input
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              className={fieldInput}
            />
          </label>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Imágenes</h2>
        <div className="grid gap-5">
          <AdminImageUploadOrUrl
            key={`thumb-${filmId ?? 'new'}`}
            secret={secret}
            blobPrefix="films/img"
            label="Portada (poster)"
            hint="Proporción típica 2:3. Se optimiza a WebP al subir."
            value={thumbnailUrl}
            onValueChange={setThumbnailUrl}
            setMsg={setMsg}
            previewAspect="poster"
          />
          <AdminImageUploadOrUrl
            key={`backdrop-${filmId ?? 'new'}`}
            secret={secret}
            blobPrefix="films/img"
            label="Fondo (backdrop)"
            hint="Imagen ancha para el hero; ideal 16:9 o similar."
            value={backdropUrl}
            onValueChange={setBackdropUrl}
            setMsg={setMsg}
            previewAspect="wide"
          />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Textos</h2>
        <label className="block">
          <span className={fieldLabel}>Géneros (separados por coma)</span>
          <input
            value={genres}
            onChange={(e) => setGenres(e.target.value)}
            className={fieldInput}
            placeholder="Drama, Thriller"
          />
        </label>
        <label className="block">
          <span className={fieldLabel}>Sinopsis</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className={fieldInput}
          />
        </label>
        <label className="block">
          <span className={fieldLabel}>Reparto</span>
          <textarea
            value={castText}
            onChange={(e) => setCastText(e.target.value)}
            rows={3}
            placeholder="Ej.: Actor A, Actor B, Actor C"
            className={fieldInput}
          />
        </label>
      </section>

      <section>
        <AdminVideoUrlOrUpload
          key={`video-${filmId ?? 'new'}`}
          secret={secret}
          value={videoUrl}
          onValueChange={setVideoUrl}
          setMsg={setMsg}
        />
      </section>

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/40 px-4 py-3">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
        />
        <span className="text-sm text-zinc-300">Publicada (visible en la web)</span>
      </label>

      {msg ? <p className="text-sm text-red-400">{msg}</p> : null}

      <div className="flex flex-wrap gap-3 border-t border-zinc-800 pt-6">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        {filmId ? (
          <button
            type="button"
            onClick={() => void remove()}
            disabled={saving}
            className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-2.5 text-sm text-red-200 hover:bg-red-950/70 disabled:opacity-50"
          >
            Eliminar
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => router.push(`/admin/${secret}/films`)}
          className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
