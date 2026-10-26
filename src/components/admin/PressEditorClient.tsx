'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, Link2, Loader2, Newspaper, Save, Trash2 } from 'lucide-react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';
import { editorTrailerValue } from '@/lib/mediaUrl';
import { NEWS_CAROUSEL_MAX } from '@/lib/heroCarousel';
import PressRichBodyEditor from '@/components/admin/PressRichBodyEditor';
import AdminCountrySelect, { type CountryOption } from '@/components/admin/AdminCountrySelect';
import { Badge, Card, Field, Notice, Segmented, Switch, cx, ui } from '@/components/admin/ui';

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
  videoUrl?: string | null;
  youtubeId?: string | null;
  externalUrl: string;
  externalUrlEn: string;
  published: boolean;
  publishedAt: string;
  publishFrom: string | null;
  publishTo?: string | null;
  featuredOnHome?: boolean;
  featuredInCarousel?: boolean;
  country?: string | null;
};

type Props = {
  secret: string;
  articleId?: string;
  countryChoices: CountryOption[];
  /** Usuario de un país: sus noticias nuevas quedan solo en su país. */
  ownCountry: CountryOption | null;
};

type LangTab = 'es' | 'en';

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function isoToLocal(v: string | null | undefined): string {
  if (!v) return '';
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? toLocalInputValue(d) : '';
}

function localInputToIso(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  const d = new Date(s);
  if (!Number.isFinite(d.getTime())) return null;
  return d.toISOString();
}

function validateUrl(label: string, raw: string): string | null {
  const ext = raw.trim();
  if (!ext) return null;
  try {
    const u = new URL(ext);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return `${label}: el enlace debe comenzar con http:// o https://`;
    }
  } catch {
    return `${label}: la dirección no es válida.`;
  }
  return null;
}

const TITLE_MAX = 120;
const SUBTITLE_MAX = 200;

export default function PressEditorClient({ secret, articleId, countryChoices, ownCountry }: Props) {
  const router = useRouter();
  const [contentCountry, setContentCountry] = useState(ownCountry && !articleId ? ownCountry.code : '');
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
  const [videoUrl, setVideoUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [publishedAt, setPublishedAt] = useState(() => toLocalInputValue(new Date()));
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [publishFrom, setPublishFrom] = useState('');
  const [publishTo, setPublishTo] = useState('');
  const [featuredOnHome, setFeaturedOnHome] = useState(false);
  const [featuredInCarousel, setFeaturedInCarousel] = useState(false);

  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/press/${articleId}`, { credentials: 'include' });
        if (!res.ok) {
          router.replace(`/admin/${secret}/press`);
          return;
        }
        const { item } = (await res.json()) as { item: Row };
        if (cancelled) return;
        setContentCountry(item.country ?? '');
        setTitle(item.title);
        setSubtitle(item.subtitle === '—' ? '' : item.subtitle);
        setBody(item.body ?? '');
        setCategory(item.category || 'Prensa');
        setAuthor(item.author ?? '');
        setExternalUrl(item.externalUrl ?? '');
        setTitleEn(item.titleEn ?? '');
        setSubtitleEn(item.subtitleEn === '—' ? '' : (item.subtitleEn ?? ''));
        setBodyEn(item.bodyEn ?? '');
        setCategoryEn(item.categoryEn ?? '');
        setAuthorEn(item.authorEn ?? '');
        setExternalUrlEn(item.externalUrlEn ?? '');
        setImageUrl(item.imageUrl);
        setAuthorImageUrl(item.authorImageUrl ?? '');
        setVideoUrl(editorTrailerValue(item.videoUrl, item.youtubeId));
        setPublished(item.published);
        setPublishedAt(isoToLocal(item.publishedAt) || toLocalInputValue(new Date()));
        setFeaturedOnHome(Boolean(item.featuredOnHome));
        setFeaturedInCarousel(Boolean(item.featuredInCarousel));
        setScheduleEnabled(Boolean(item.publishFrom || item.publishTo));
        setPublishFrom(isoToLocal(item.publishFrom));
        setPublishTo(isoToLocal(item.publishTo));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [articleId, secret, router]);

  const snapshot = useMemo(
    () =>
      JSON.stringify([
        title,
        subtitle,
        body,
        category,
        author,
        externalUrl,
        titleEn,
        subtitleEn,
        bodyEn,
        categoryEn,
        authorEn,
        externalUrlEn,
        imageUrl,
        authorImageUrl,
        videoUrl,
        published,
        publishedAt,
        scheduleEnabled,
        publishFrom,
        publishTo,
        featuredOnHome,
        featuredInCarousel,
        contentCountry,
      ]),
    [
      contentCountry,
      title,
      subtitle,
      body,
      category,
      author,
      externalUrl,
      titleEn,
      subtitleEn,
      bodyEn,
      categoryEn,
      authorEn,
      externalUrlEn,
      imageUrl,
      authorImageUrl,
      videoUrl,
      published,
      publishedAt,
      scheduleEnabled,
      publishFrom,
      publishTo,
      featuredOnHome,
      featuredInCarousel,
    ],
  );
  const [initial, setInitial] = useState<string | null>(null);
  useEffect(() => {
    if (!loading && initial === null) setInitial(snapshot);
  }, [loading, initial, snapshot]);
  const dirty = initial !== null && snapshot !== initial;

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  async function remove() {
    if (!articleId || !window.confirm('¿Eliminar esta noticia de forma permanente?')) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/press/${articleId}`, { method: 'DELETE', credentials: 'include' });
      if (!res.ok) {
        setMsg('No se pudo eliminar.');
        return;
      }
      setInitial(snapshot);
      router.push(`/admin/${secret}/press`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    if (saving) return;
    setMsg(null);
    if (!title.trim()) {
      setTab('es');
      setMsg('El título en español es obligatorio.');
      return;
    }
    if (scheduleEnabled && !publishFrom.trim()) {
      setMsg('Elegí desde cuándo se publica, o desactivá «Programar publicación».');
      return;
    }
    const publishedAtIso = localInputToIso(publishedAt);
    if (!publishedAtIso) {
      setMsg('Elegí una fecha válida para la nota.');
      return;
    }
    const ext = externalUrl.trim();
    const extEn = externalUrlEn.trim();
    const err = validateUrl('Enlace (ES)', ext) || validateUrl('Enlace (EN)', extEn);
    if (err) {
      setMsg(err);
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
      videoUrl,
      externalUrl: ext,
      externalUrlEn: extEn,
      published,
      publishedAt: publishedAtIso,
      publishFrom: scheduleEnabled ? publishFrom.trim() || null : null,
      publishTo: scheduleEnabled ? publishTo.trim() || null : null,
      featuredOnHome,
      featuredInCarousel,
      ...(ownCountry ? {} : { country: contentCountry }),
    };

    setSaving(true);
    try {
      const res = await fetch(articleId ? `/api/admin/${secret}/press/${articleId}` : `/api/admin/${secret}/press`, {
        method: articleId ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg(j.error === 'forbidden' ? 'Tu usuario no tiene permiso para esta acción.' : (j.error ?? 'Error al guardar.'));
        return;
      }
      setInitial(snapshot);
      router.push(`/admin/${secret}/press`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void saveRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-14 animate-pulse rounded-[14px] bg-adm-card" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[520px] animate-pulse rounded-[18px] bg-adm-card" />
          <div className="h-[420px] animate-pulse rounded-[18px] bg-adm-card" />
        </div>
      </div>
    );
  }

  const isNew = !articleId;
  const es = tab === 'es';
  const previewDate = (() => {
    const d = new Date(publishedAt);
    return Number.isFinite(d.getTime())
      ? new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
      : '';
  })();

  return (
    <div>
      <div className="sticky top-[60px] z-20 -mx-4 -mt-7 mb-6 border-b border-adm-line bg-adm-header px-4 py-3 backdrop-blur-xl sm:-mx-[26px] sm:px-[26px]">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/admin/${secret}/press`} className={ui.iconBtn} aria-label="Volver a Noticias">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-extrabold tracking-[-0.02em] text-adm-fg">
              {isNew ? 'Nueva noticia' : title.trim() || 'Sin título'}
            </p>
            <p className="flex items-center gap-2 text-xs text-adm-muted">
              {dirty ? (
                <span className="inline-flex items-center gap-1 font-semibold text-adm-warn">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" /> Cambios sin guardar
                </span>
              ) : (
                <span>{isNew ? 'Escribí la nota y guardá' : 'Todo guardado'}</span>
              )}
              <span className="hidden text-adm-subtle sm:inline">· Ctrl+S para guardar</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {articleId ? (
              <button type="button" onClick={() => void remove()} disabled={saving} className={ui.btnDanger}>
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Eliminar</span>
              </button>
            ) : null}
            <Link href={`/admin/${secret}/press`} className={cx(ui.btnGhost, 'hidden sm:inline-flex')}>
              Cancelar
            </Link>
            <button type="button" onClick={() => void save()} disabled={saving} className={ui.btnPrimary}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Guardando…' : isNew ? 'Crear noticia' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>

      {msg ? (
        <div className="mb-5">
          <Notice tone="danger" title={msg} />
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Card
            title="Contenido"
            description={es ? 'Texto para /es.' : 'Texto para /en. Lo que quede vacío se muestra en español.'}
            actions={
              <div style={{ display: 'none' }}>
                <Segmented
                  size="sm"
                  label="Idioma"
                  value={tab}
                  onChange={setTab}
                  options={[
                    { value: 'es', label: 'Español' },
                    { value: 'en', label: 'English' },
                  ]}
                />
              </div>
            }
          >
            <div className="space-y-4">
              <Field label={es ? 'Título' : 'Title'} required={es} optional={!es} count={(es ? title : titleEn).length} max={TITLE_MAX}>
                <input
                  value={es ? title : titleEn}
                  onChange={(e) => (es ? setTitle : setTitleEn)(e.target.value)}
                  className={cx(ui.input, 'h-11 text-[15px] font-semibold')}
                  placeholder={es ? 'Titular de la nota' : title || 'English headline'}
                />
              </Field>
              <Field
                label={es ? 'Bajada' : 'Subtitle'}
                optional
                count={(es ? subtitle : subtitleEn).length}
                max={SUBTITLE_MAX}
              >
                <textarea
                  value={es ? subtitle : subtitleEn}
                  onChange={(e) => (es ? setSubtitle : setSubtitleEn)(e.target.value)}
                  rows={2}
                  className={ui.textarea}
                  placeholder={es ? 'Línea secundaria bajo el título' : subtitle || 'Secondary line'}
                />
              </Field>
              <Field
                label={es ? 'Cuerpo' : 'Body'}
                optional
                hint={
                  es
                    ? 'Podés pegar desde Word o Google Docs: se conservan listas, negritas, subtítulos y enlaces.'
                    : 'Paste from Word or Google Docs: lists, bold, headings and links are kept.'
                }
              >
                <PressRichBodyEditor
                  key={`body-${tab}`}
                  value={es ? body : bodyEn}
                  onChange={es ? setBody : setBodyEn}
                  placeholder={es ? 'Texto de la nota…' : 'Article text…'}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={es ? 'Categoría' : 'Category'} optional>
                  <input
                    value={es ? category : categoryEn}
                    onChange={(e) => (es ? setCategory : setCategoryEn)(e.target.value)}
                    className={ui.input}
                    placeholder={es ? 'Prensa' : category || 'Press'}
                  />
                </Field>
                <Field label={es ? 'Autor' : 'Author'} optional>
                  <input
                    value={es ? author : authorEn}
                    onChange={(e) => (es ? setAuthor : setAuthorEn)(e.target.value)}
                    className={ui.input}
                    placeholder={es ? '' : author}
                  />
                </Field>
              </div>
              <Field
                label={es ? 'Enlace externo' : 'External link'}
                optional
                hint={
                  es
                    ? 'Si la nota está en otro medio, pegá el enlace: el botón «Ver más» lleva ahí. Vacío: se usa el cuerpo de arriba.'
                    : 'If empty, the Spanish link is used.'
                }
              >
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                  <input
                    type="url"
                    inputMode="url"
                    value={es ? externalUrl : externalUrlEn}
                    onChange={(e) => (es ? setExternalUrl : setExternalUrlEn)(e.target.value)}
                    className={cx(ui.input, ui.mono, 'pl-9')}
                    placeholder="https://…"
                  />
                </div>
              </Field>
            </div>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[140px]">
          <Card title="Publicación" bodyClassName="space-y-3 p-4">
            {ownCountry ? (
              contentCountry ? (
                <AdminCountrySelect value={contentCountry} onChange={setContentCountry} options={[]} lockedLabel={ownCountry.label} />
              ) : null
            ) : (
              <AdminCountrySelect value={contentCountry} onChange={setContentCountry} options={countryChoices} />
            )}
            <Switch checked={published} onChange={setPublished} label="Publicada" description="Visible en la web." />
            <Switch
              checked={featuredOnHome}
              onChange={setFeaturedOnHome}
              label="Destacada en la portada"
              description="Aparece en «Noticias relevantes»."
            />
            <Switch
              checked={featuredInCarousel}
              onChange={setFeaturedInCarousel}
              label="En el carrusel de Noticias"
              description={`Se muestran las ${NEWS_CAROUSEL_MAX} más recientes marcadas.`}
            />
            <Field label="Fecha de la nota" hint="Es la fecha que se muestra en la web.">
              <input
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className={ui.input}
              />
            </Field>
            <Switch
              checked={scheduleEnabled}
              onChange={(on) => {
                setScheduleEnabled(on);
                if (!on) setPublishFrom('');
                if (on && !publishFrom.trim()) setPublishFrom(toLocalInputValue(new Date()));
              }}
              label="Programar publicación"
            />
            {scheduleEnabled ? (
              <div className="space-y-3 rounded-[12px] border border-adm-line p-3">
                <Field label="Visible desde" required>
                  <input
                    type="datetime-local"
                    value={publishFrom}
                    onChange={(e) => setPublishFrom(e.target.value)}
                    className={ui.input}
                  />
                </Field>
                <Field label="Visible hasta" optional>
                  <input
                    type="datetime-local"
                    value={publishTo}
                    onChange={(e) => setPublishTo(e.target.value)}
                    className={ui.input}
                  />
                </Field>
              </div>
            ) : null}
          </Card>

          <Card bodyClassName="p-4">
            <AdminImageUploadOrUrl
              key={`press-img-${articleId ?? 'new'}`}
              secret={secret}
              blobPrefix="press/img"
              label="Imagen principal"
              idealKind="press"
              value={imageUrl}
              onValueChange={setImageUrl}
              setMsg={setMsg}
              previewAspect="wide"
            />
          </Card>

          <Card bodyClassName="p-4">
            <AdminImageUploadOrUrl
              key={`press-author-${articleId ?? 'new'}`}
              secret={secret}
              blobPrefix="press/author"
              label="Foto del autor"
              hint="Opcional"
              value={authorImageUrl}
              onValueChange={setAuthorImageUrl}
              setMsg={setMsg}
              previewAspect="poster"
            />
          </Card>

          <Card bodyClassName="p-4">
            <AdminVideoUrlOrUpload
              key={`press-video-${articleId ?? 'new'}`}
              secret={secret}
              blobPrefix="press/video"
              label="Vídeo"
              hint="Opcional. YouTube o un archivo. Si es un archivo, se reproduce en la nota."
              value={videoUrl}
              onValueChange={setVideoUrl}
              setMsg={setMsg}
            />
          </Card>

          <div>
            <p className={cx(ui.overline, 'mb-2')}>Así se ve en el listado</p>
            <div className={cx(ui.card, 'overflow-hidden')}>
              <div className="aspect-video bg-adm-raised">
                {imageUrl.trim() ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-adm-subtle">
                    <Newspaper className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="space-y-1.5 p-4">
                <div className="flex items-center gap-2">
                  <Badge tone="accent">{category.trim() || 'Prensa'}</Badge>
                  <span className="text-[11px] text-adm-subtle">{previewDate}</span>
                </div>
                <p className="line-clamp-2 text-[15px] font-extrabold leading-snug text-adm-fg">{title.trim() || 'Sin título'}</p>
                {subtitle.trim() ? <p className="line-clamp-2 text-xs text-adm-muted">{subtitle}</p> : null}
                {externalUrl.trim() ? (
                  <p className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-adm-accent-fg">
                    Ver más <ExternalLink className="h-3 w-3" />
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
