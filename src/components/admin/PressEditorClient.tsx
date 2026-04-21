'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';

type Row = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  externalUrl: string;
  published: boolean;
};

type Props = { secret: string; articleId?: string };

export default function PressEditorClient({ secret, articleId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(!!articleId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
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
        setImageUrl(item.imageUrl);
        setExternalUrl(item.externalUrl ?? '');
        setPublished(item.published);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [articleId, secret, router]);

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
    const ext = externalUrl.trim();
    if (ext) {
      try {
        const u = new URL(ext);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          setMsg('El enlace debe comenzar con http:// o https://');
          setSaving(false);
          return;
        }
      } catch {
        setMsg('El enlace no es una URL válida.');
        setSaving(false);
        return;
      }
    }

    const payload = {
      title,
      subtitle,
      imageUrl,
      externalUrl: ext,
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

  const fieldLabel = 'text-xs font-medium text-zinc-400';
  const fieldInput =
    'mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-blue/50 focus:outline-none focus:ring-1 focus:ring-brand-blue/30';

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      <div>
        <h1 className="text-xl font-semibold text-white">
          {articleId ? 'Editar nota de prensa' : 'Nueva nota de prensa'}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Imagen, título, subtítulo y enlace externo. En la web, &quot;Ver más&quot; abre ese enlace en una
          pestaña nueva (como en sitios de prensa tipo THR3).
        </p>
      </div>

      <AdminImageUploadOrUrl
        key={`press-img-${articleId ?? 'new'}`}
        secret={secret}
        blobPrefix="press/img"
        label="Imagen"
        hint="Subí el archivo o pegá la URL de la imagen. Aparece en la tarjeta y en el bloque destacado."
        value={imageUrl}
        onValueChange={setImageUrl}
        setMsg={setMsg}
        previewAspect="wide"
      />

      <section className="space-y-4 rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-5">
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
            placeholder="Línea secundaria bajo el título"
          />
        </label>
        <label className="block">
          <span className={fieldLabel}>Enlace de la nota (Ver más)</span>
          <input
            type="url"
            inputMode="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            className={`${fieldInput} font-mono text-xs`}
            placeholder="https://ejemplo.com/prensa/articulo"
          />
          <p className="mt-2 text-xs text-zinc-500">
            Opcional pero recomendado: URL completa del medio donde está publicada la noticia. Si lo dejás
            vacío, &quot;Ver más&quot; lleva a la ficha interna del sitio.
          </p>
        </label>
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
        {articleId ? (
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
          onClick={() => router.push(`/admin/${secret}/press`)}
          className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
