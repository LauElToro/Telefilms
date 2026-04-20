'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type Row = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  category: string;
  author: string;
  publishedAt: string;
  imageUrl: string;
  videoUrl: string | null;
  youtubeId: string | null;
  published: boolean;
};

type Props = { secret: string; articleId?: string };

function toLocalInput(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function PressEditorClient({ secret, articleId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(!!articleId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Prensa');
  const [author, setAuthor] = useState('');
  const [publishedAt, setPublishedAt] = useState(toLocalInput(new Date().toISOString()));
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [published, setPublished] = useState(true);

  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/press/${articleId}`, {
          credentials: 'include',
        });
        if (!res.ok) {
          router.replace(`/admin/${secret}/press`);
          return;
        }
        const { item } = (await res.json()) as { item: Row };
        if (cancelled) return;
        setTitle(item.title);
        setSubtitle(item.subtitle);
        setBody(item.body);
        setCategory(item.category);
        setAuthor(item.author);
        setPublishedAt(toLocalInput(item.publishedAt));
        setImageUrl(item.imageUrl);
        setVideoUrl(item.videoUrl ?? '');
        setYoutubeId(item.youtubeId ?? '');
        setPublished(item.published);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [articleId, secret, router]);

  async function upload(kind: 'image' | 'video', file: File | null, setter: (u: string) => void) {
    if (!file) return;
    setMsg(null);
    const fd = new FormData();
    fd.set('file', file);
    fd.set('kind', kind);
    fd.set('prefix', kind === 'video' ? 'press/video' : 'press/img');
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
    if (!articleId || !window.confirm('¿Eliminar esta publicación?')) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/press/${articleId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        setMsg('No se pudo eliminar');
        setSaving(false);
        return;
      }
      router.push(`/admin/${secret}/press`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    const iso = publishedAt ? new Date(publishedAt).toISOString() : new Date().toISOString();
    const payload = {
      title,
      subtitle,
      body,
      category,
      author,
      publishedAt: iso,
      imageUrl,
      videoUrl: videoUrl || undefined,
      youtubeId: youtubeId || undefined,
      published,
    };

    const url = articleId
      ? `/api/admin/${secret}/press/${articleId}`
      : `/api/admin/${secret}/press`;
    const res = await fetch(url, {
      method: articleId ? 'PATCH' : 'POST',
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
    router.push(`/admin/${secret}/press`);
    router.refresh();
    setSaving(false);
  }

  if (loading) return <p className="text-zinc-500">Cargando…</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold text-white">
        {articleId ? 'Editar nota de prensa' : 'Nueva nota de prensa'}
      </h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Título</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Subtítulo / chapo</span>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Descripción / cuerpo</span>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={8}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Categoría</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Autor</span>
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Fecha de publicación</span>
          <input
            type="datetime-local"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Imagen (URL)</span>
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
          />
          <input
            type="file"
            accept="image/*"
            className="mt-2 text-xs text-zinc-500"
            onChange={(e) => void upload('image', e.target.files?.[0] ?? null, setImageUrl)}
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">Vídeo (URL Blob)</span>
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
        <label className="block text-sm sm:col-span-2">
          <span className="text-zinc-400">YouTube (solo id)</span>
          <input
            value={youtubeId}
            onChange={(e) => setYoutubeId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
          />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          <span className="text-zinc-300">Publicada</span>
        </label>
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
        {articleId ? (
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
          onClick={() => router.push(`/admin/${secret}/press`)}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
