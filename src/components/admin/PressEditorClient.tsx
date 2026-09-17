'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import PressRichBodyEditor from '@/components/admin/PressRichBodyEditor';

type Row = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  category: string;
  author: string;
  titleEn: string;
  subtitleEn: string;
  bodyEn: string;
  categoryEn: string;
  authorEn: string;
  imageUrl: string;
  authorImageUrl: string;
  externalUrl: string;
  externalUrlEn: string;
  published: boolean;
  publishedAt: string;
  publishFrom: string | null;
  publishTo?: string | null;
  featuredOnHome?: boolean;
};

type Props = { secret: string; articleId?: string };

type LangTab = 'es' | 'en';

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}`;
}

function localInputToIso(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  const d = new Date(s);
  if (!Number.isFinite(d.getTime())) return null;
  return d.toISOString();
}

export default function PressEditorClient({ secret, articleId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(!!articleId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<LangTab>('es');

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Prensa');
  const [author, setAuthor] = useState('');
  const [externalUrl, setExternalUrl] = useState('');

  const [titleEn, setTitleEn] = useState('');
  const [subtitleEn, setSubtitleEn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [categoryEn, setCategoryEn] = useState('');
  const [authorEn, setAuthorEn] = useState('');
  const [externalUrlEn, setExternalUrlEn] = useState('');

  const [imageUrl, setImageUrl] = useState('');
  const [authorImageUrl, setAuthorImageUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [publishedAt, setPublishedAt] = useState(() => toLocalInputValue(new Date()));
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [publishFrom, setPublishFrom] = useState('');
  const [publishTo, setPublishTo] = useState('');
  const [featuredOnHome, setFeaturedOnHome] = useState(false);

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
        setSubtitle(item.subtitle === '—' ? '' : item.subtitle);
        setBody(item.body ?? '');
        setCategory(item.category || 'Prensa');
        setAuthor(item.author ?? '');
        setExternalUrl(item.externalUrl ?? '');
        setTitleEn(item.titleEn ?? '');
        setSubtitleEn(item.subtitleEn === '—' ? '' : item.subtitleEn ?? '');
        setBodyEn(item.bodyEn ?? '');
        setCategoryEn(item.categoryEn ?? '');
        setAuthorEn(item.authorEn ?? '');
        setExternalUrlEn(item.externalUrlEn ?? '');
        setImageUrl(item.imageUrl);
        setAuthorImageUrl(item.authorImageUrl ?? '');
        setPublished(item.published);
        setPublishedAt(() => {
          const d = new Date(item.publishedAt);
          return Number.isFinite(d.getTime()) ? toLocalInputValue(d) : toLocalInputValue(new Date());
        });
        setFeaturedOnHome(Boolean(item.featuredOnHome));
        setScheduleEnabled(Boolean(item.publishFrom || item.publishTo));
        setPublishFrom(() => {
          if (!item.publishFrom) return '';
          const d = new Date(item.publishFrom);
          return Number.isFinite(d.getTime()) ? toLocalInputValue(d) : '';
        });
        setPublishTo(() => {
          if (!item.publishTo) return '';
          const d = new Date(item.publishTo);
          return Number.isFinite(d.getTime()) ? toLocalInputValue(d) : '';
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [articleId, secret, router]);

  function validateUrl(label: string, raw: string): string | null {
    const ext = raw.trim();
    if (!ext) return null;
    try {
      const u = new URL(ext);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') {
        return `${label}: el enlace debe comenzar con http:// o https://`;
      }
    } catch {
      return `${label}: URL no válida.`;
    }
    return null;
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

    if (!title.trim()) {
      setMsg('El título en español es obligatorio.');
      setTab('es');
      setSaving(false);
      return;
    }
    if (scheduleEnabled && !publishFrom.trim()) {
      setMsg('Elegí una fecha/hora para programar la publicación (o desactivá “Programar publicación”).');
      setSaving(false);
      return;
    }

    const publishedAtIso = localInputToIso(publishedAt);
    if (!publishedAtIso) {
      setMsg('Elegí una fecha/hora válida para la fecha de la nota.');
      setSaving(false);
      return;
    }

    const ext = externalUrl.trim();
    const extEn = externalUrlEn.trim();
    const err =
      validateUrl('Enlace (ES)', ext) ||
      validateUrl('Enlace (EN)', extEn);
    if (err) {
      setMsg(err);
      setSaving(false);
      return;
    }

    const payload = {
      title,
      subtitle: subtitle.trim() || '—',
      body: body.trim(),
      category: category.trim() || 'Prensa',
      author: author.trim(),
      titleEn: titleEn.trim(),
      subtitleEn: subtitleEn.trim(),
      bodyEn: bodyEn.trim(),
      categoryEn: categoryEn.trim(),
      authorEn: authorEn.trim(),
      imageUrl,
      authorImageUrl: authorImageUrl.trim(),
      externalUrl: ext,
      externalUrlEn: extEn,
      published,
      publishedAt: publishedAtIso,
      publishFrom: scheduleEnabled ? publishFrom.trim() || null : null,
      publishTo: scheduleEnabled ? publishTo.trim() || null : null,
      featuredOnHome,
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
  const tabBtn = (id: LangTab, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
        tab === id
          ? 'border border-b-0 border-zinc-700 bg-zinc-900 text-white'
          : 'border border-transparent text-zinc-500 hover:text-zinc-300'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      <div>
        <h1 className="text-xl font-semibold text-white">
          {articleId ? 'Editar nota de prensa' : 'Nueva nota de prensa'}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Configurá el texto en español e inglés. En la web, si falta traducción en un campo EN, se muestra el valor en
          ES. Imagen y publicación son comunes a ambos idiomas.
        </p>
      </div>

      <AdminImageUploadOrUrl
        key={`press-img-${articleId ?? 'new'}`}
        secret={secret}
        blobPrefix="press/img"
        label="Imagen"
        hint="Subí el archivo o pegá la URL. Misma imagen para /es y /en."
        idealKind="press"
        value={imageUrl}
        onValueChange={setImageUrl}
        setMsg={setMsg}
        previewAspect="wide"
      />

      <AdminImageUploadOrUrl
        key={`press-author-${articleId ?? 'new'}`}
        secret={secret}
        blobPrefix="press/author"
        label="Foto del autor"
        hint="Opcional. Si queda vacía, en la web no se muestra ningún retrato (solo nombre y fecha si los cargás)."
        idealKind="press"
        value={authorImageUrl}
        onValueChange={setAuthorImageUrl}
        setMsg={setMsg}
        previewAspect="poster"
      />

      <div className="flex gap-1 border-b border-zinc-800">
        {tabBtn('es', 'Español')}
        {tabBtn('en', 'English')}
      </div>

      {tab === 'es' ? (
        <section className="space-y-4 rounded-xl rounded-tl-none border border-zinc-800/80 bg-zinc-950/30 p-5">
          <label className="block">
            <span className={fieldLabel}>Título</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={fieldInput}
              required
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
            <span className={fieldLabel}>Cuerpo (ficha interna sin enlace externo)</span>
            <p className="mt-1 text-xs text-zinc-500">
              Copiá desde Word o Google Docs y pegá acá: listas, negritas, subtítulos y enlaces se conservan.
            </p>
            <PressRichBodyEditor
              key="body-es"
              value={body}
              onChange={setBody}
              className="mt-1.5"
              placeholder="Texto largo opcional para la página /editorial/[id] en español."
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={fieldLabel}>Categoría</span>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={fieldInput}
                placeholder="Prensa"
              />
            </label>
            <label className="block">
              <span className={fieldLabel}>Autor</span>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={fieldInput}
                placeholder="Opcional"
              />
            </label>
          </div>
          <label className="block">
            <span className={fieldLabel}>Enlace externo (Ver más)</span>
            <input
              type="url"
              inputMode="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className={`${fieldInput} font-mono text-xs`}
              placeholder="https://…"
            />
            <p className="mt-2 text-xs text-zinc-500">
              Opcional: URL del medio. Vacío = ficha interna con el cuerpo de arriba.
            </p>
          </label>
        </section>
      ) : (
        <section className="space-y-4 rounded-xl rounded-tr-none border border-zinc-800/80 bg-zinc-950/30 p-5">
          <p className="text-xs text-zinc-500">
            Los campos vacíos en inglés usan la versión en español en <code className="text-zinc-400">/en</code>.
          </p>
          <label className="block">
            <span className={fieldLabel}>Title</span>
            <input
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className={fieldInput}
              placeholder="English headline"
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Subtitle</span>
            <input
              value={subtitleEn}
              onChange={(e) => setSubtitleEn(e.target.value)}
              className={fieldInput}
              placeholder="Secondary line"
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Body (internal article)</span>
            <p className="mt-1 text-xs text-zinc-500">
              Paste from Word or Google Docs: lists, bold, headings and links are kept.
            </p>
            <PressRichBodyEditor
              key="body-en"
              value={bodyEn}
              onChange={setBodyEn}
              className="mt-1.5"
              placeholder="Long text for /en/editorial/[id] when there is no external link."
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={fieldLabel}>Category</span>
              <input
                value={categoryEn}
                onChange={(e) => setCategoryEn(e.target.value)}
                className={fieldInput}
                placeholder="Press"
              />
            </label>
            <label className="block">
              <span className={fieldLabel}>Author</span>
              <input
                value={authorEn}
                onChange={(e) => setAuthorEn(e.target.value)}
                className={fieldInput}
                placeholder="Optional"
              />
            </label>
          </div>
          <label className="block">
            <span className={fieldLabel}>External link (EN)</span>
            <input
              type="url"
              inputMode="url"
              value={externalUrlEn}
              onChange={(e) => setExternalUrlEn(e.target.value)}
              className={`${fieldInput} font-mono text-xs`}
              placeholder="https://… (optional; falls back to Spanish URL)"
            />
          </label>
        </section>
      )}

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/40 px-4 py-3">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
        />
        <span className="text-sm text-zinc-300">Publicada (visible en la web)</span>
      </label>

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/40 px-4 py-3">
        <input
          type="checkbox"
          checked={featuredOnHome}
          onChange={(e) => setFeaturedOnHome(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
        />
        <span className="text-sm text-zinc-300">Destacar en home (Noticias relevantes)</span>
      </label>

      <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 px-4 py-3">
        <span className={fieldLabel}>Fecha de la nota</span>
        <input
          type="datetime-local"
          value={publishedAt}
          onChange={(e) => setPublishedAt(e.target.value)}
          className={`${fieldInput} mt-2 max-w-xs`}
        />
        <p className="mt-2 text-xs text-zinc-500">
          Se muestra en la web como fecha de publicación de la nota.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 px-4 py-3">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={scheduleEnabled}
            onChange={(e) => {
              const on = e.target.checked;
              setScheduleEnabled(on);
              if (!on) setPublishFrom('');
              if (on && !publishFrom.trim()) setPublishFrom(toLocalInputValue(new Date()));
            }}
            className="h-4 w-4 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
          />
          <span className="text-sm text-zinc-300">Programar publicación</span>
        </label>
        {scheduleEnabled ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <span className={fieldLabel}>Visible desde</span>
              <input
                type="datetime-local"
                value={publishFrom}
                onChange={(e) => setPublishFrom(e.target.value)}
                className={`${fieldInput} max-w-xs`}
              />
            </div>
            <div>
              <span className={fieldLabel}>Visible hasta</span>
              <input
                type="datetime-local"
                value={publishTo}
                onChange={(e) => setPublishTo(e.target.value)}
                className={`${fieldInput} max-w-xs`}
              />
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs text-zinc-500">Desactivado: se publica de forma inmediata.</p>
        )}
      </div>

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
