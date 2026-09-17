'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';
import { translateFilmGenreToEnglish } from '@/lib/filmGenresI18n';
import { homeSectionsIncludeFeatured } from '@/lib/cms/homeFeatured';

/** Géneros frecuentes en el catálogo + variantes habituales; siempre podés agregar otro abajo. */
const GENRE_SUGGESTIONS = [
  'Acción',
  'Animación',
  'Aventura',
  'Biografia',
  'Ciencia ficción',
  'Comedia',
  'Crimen',
  'Documental',
  'Drama',
  'Emoción',
  'Fantasía',
  'Histórico',
  'Musical',
  'Romance',
  'Suspense',
  'Terror',
  'Thriller',
  'Western',
  'General',
].sort((a, b) => a.localeCompare(b, 'es'));

function dedupeGenres(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const g = raw.trim();
    if (!g) continue;
    const key = g.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(g);
  }
  return out;
}

function EditorGenreField({
  genres,
  setGenres,
  genreDraft,
  setGenreDraft,
  fieldLabel,
  fieldInput,
  hint,
  otherPlaceholder,
  genreHeading = 'Géneros',
  suggestionsLabel,
  uiLocale,
}: {
  genres: string[];
  setGenres: React.Dispatch<React.SetStateAction<string[]>>;
  genreDraft: string;
  setGenreDraft: React.Dispatch<React.SetStateAction<string>>;
  fieldLabel: string;
  fieldInput: string;
  hint: string;
  otherPlaceholder: string;
  genreHeading?: string;
  /** Etiqueta de la fila de chips sugeridos (ES/EN). */
  suggestionsLabel: string;
  /** Solo afecta cómo se muestran los textos; en BD siempre se guardan los valores en español del catálogo. */
  uiLocale: 'es' | 'en';
}) {
  const displayLabel = (stored: string) =>
    uiLocale === 'en' ? translateFilmGenreToEnglish(stored) : stored;

  const suggestionSet = useMemo(
    () => new Set(genres.map((g) => g.toLowerCase())),
    [genres],
  );

  const toggleSuggestion = (label: string) => {
    const key = label.toLowerCase();
    setGenres((prev) => {
      const has = prev.some((g) => g.toLowerCase() === key);
      if (has) return prev.filter((g) => g.toLowerCase() !== key);
      return [...prev, label];
    });
  };

  const removeGenreAt = (index: number) => {
    setGenres((prev) => prev.filter((_, i) => i !== index));
  };

  const promoteGenre = (index: number) => {
    if (index <= 0) return;
    setGenres((prev) => {
      const next = [...prev];
      const [x] = next.splice(index, 1);
      next.unshift(x);
      return next;
    });
  };

  const addCustomGenre = () => {
    const g = genreDraft.trim();
    if (!g) return;
    setGenres((prev) => dedupeGenres([...prev, g]));
    setGenreDraft('');
  };

  return (
    <div className="block space-y-3">
      <div>
        <span className={fieldLabel}>{genreHeading}</span>
        <p className="mt-1 text-xs text-zinc-500">{hint}</p>
      </div>
      {genres.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {genres.map((g, i) => (
            <li
              key={`${g}-${i}`}
              className="inline-flex max-w-full items-center gap-1 rounded-full border border-zinc-600 bg-zinc-900/80 py-1 pl-3 pr-1 text-sm text-white"
            >
              <span className="min-w-0 truncate">
                {i === 0 ? <span className="text-zinc-400">1 · </span> : null}
                {displayLabel(g)}
              </span>
              {i > 0 ? (
                <button
                  type="button"
                  title="Poner primero (género principal)"
                  onClick={() => promoteGenre(i)}
                  className="shrink-0 rounded px-1.5 py-0.5 text-xs text-brand-blue hover:bg-zinc-800"
                >
                  ↑
                </button>
              ) : null}
              <button
                type="button"
                title="Quitar"
                onClick={() => removeGenreAt(i)}
                className="shrink-0 rounded-full p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                aria-label={`Quitar ${displayLabel(g)}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-amber-200/90">
          {uiLocale === 'es'
            ? 'Sin géneros: al guardar se usará «General».'
            : 'No genres: saving will use «General» in the catalog (same as ES tab).'}
        </p>
      )}
      <div>
        <span className={`${fieldLabel} mb-2 block`}>{suggestionsLabel}</span>
        <div className="flex flex-wrap gap-2">
          {GENRE_SUGGESTIONS.map((g) => {
            const on = suggestionSet.has(g.toLowerCase());
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleSuggestion(g)}
                className={
                  on
                    ? 'rounded-full border border-brand-blue/60 bg-brand-blue/25 px-3 py-1 text-xs font-medium text-white'
                    : 'rounded-full border border-zinc-600 bg-zinc-900/60 px-3 py-1 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:bg-zinc-800'
                }
              >
                {displayLabel(g)}
              </button>
            );
          })}
        </div>
      </div>
      <label className="block">
        <span className={fieldLabel}>{uiLocale === 'en' ? 'Other genre' : 'Otro género'}</span>
        <div className="mt-1.5 flex flex-wrap gap-2 sm:flex-nowrap">
          <input
            value={genreDraft}
            onChange={(e) => setGenreDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomGenre();
              }
            }}
            className={`${fieldInput} sm:min-w-0 sm:flex-1`}
            placeholder={otherPlaceholder}
          />
          <button
            type="button"
            onClick={addCustomGenre}
            className="shrink-0 rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700"
          >
            {uiLocale === 'en' ? 'Add' : 'Agregar'}
          </button>
        </div>
      </label>
    </div>
  );
}

type FilmRow = {
  id: string;
  title: string;
  subtitle: string | null;
  year: number;
  director: string;
  duration: string;
  durationEn: string | null;
  thumbnailUrl: string;
  backdropUrl: string;
  genresJson: string;
  description: string;
  descriptionEn: string;
  castText: string;
  castTextEn: string;
  titleEn: string | null;
  subtitleEn: string | null;
  directorEn: string | null;
  videoUrl: string | null;
  published: boolean;
  homeSectionsJson?: string;
  publishFrom: string | null;
  publishTo: string | null;
  gallery?: { url: string }[];
};

type Props = { secret: string; filmId?: string };

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}`;
}

export default function FilmEditorClient({ secret, filmId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(!!filmId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [director, setDirector] = useState('');
  const [duration, setDuration] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [backdropUrl, setBackdropUrl] = useState('');
  const [genres, setGenres] = useState<string[]>(['Drama']);
  const [genreDraft, setGenreDraft] = useState('');
  const [description, setDescription] = useState('');
  const [castText, setCastText] = useState('');

  const [titleEn, setTitleEn] = useState('');
  const [subtitleEn, setSubtitleEn] = useState('');
  const [directorEn, setDirectorEn] = useState('');
  const [durationEn, setDurationEn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [castTextEn, setCastTextEn] = useState('');

  const [videoUrl, setVideoUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [featuredOnHome, setFeaturedOnHome] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [publishFrom, setPublishFrom] = useState('');
  const [publishTo, setPublishTo] = useState('');
  const [gallery, setGallery] = useState<string[]>([]);
  const [galleryDraft, setGalleryDraft] = useState('');
  const [textLocale, setTextLocale] = useState<'es' | 'en'>('es');

  useEffect(() => {
    setGenreDraft('');
  }, [textLocale]);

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
        setDuration(item.duration ?? '');
        setThumbnailUrl(item.thumbnailUrl);
        setBackdropUrl(item.backdropUrl);
        try {
          const g = JSON.parse(item.genresJson) as string[];
          setGenres(Array.isArray(g) ? dedupeGenres(g) : ['General']);
        } catch {
          setGenres(['General']);
        }
        setDescription(item.description);
        setDescriptionEn(item.descriptionEn ?? '');
        setCastText(item.castText ?? '');
        setCastTextEn(item.castTextEn ?? '');
        setTitleEn(item.titleEn ?? '');
        setSubtitleEn(item.subtitleEn ?? '');
        setDirectorEn(item.directorEn ?? '');
        setDurationEn(item.durationEn ?? '');
        setVideoUrl(item.videoUrl ?? '');
        setPublished(item.published);
        setFeaturedOnHome(homeSectionsIncludeFeatured(item.homeSectionsJson));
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
        setGallery((item.gallery ?? []).map((g) => g.url).filter(Boolean));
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
    const genreList = dedupeGenres(genres);
    const y = Math.round(Number(year));
    const yearNorm = Number.isFinite(y) ? Math.min(2100, Math.max(1000, y)) : new Date().getFullYear();
    if (scheduleEnabled && !publishFrom.trim()) {
      setMsg('Elegí una fecha/hora para programar la publicación (o desactivá “Programar publicación”).');
      setSaving(false);
      return;
    }
    const payload = {
      title,
      subtitle: subtitle || undefined,
      year: yearNorm,
      director,
      duration,
      durationEn: durationEn.trim() || null,
      thumbnailUrl,
      backdropUrl,
      genres: genreList,
      description,
      descriptionEn,
      castText,
      castTextEn,
      titleEn: titleEn.trim() || null,
      subtitleEn: subtitleEn.trim() || null,
      directorEn: directorEn.trim() || null,
      videoUrl: videoUrl || undefined,
      published,
      featuredOnHome,
      publishFrom: scheduleEnabled ? publishFrom.trim() || null : null,
      publishTo: scheduleEnabled ? publishTo.trim() || null : null,
      gallery,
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
          Los textos de la ficha usan el mismo estilo de pestañas que las imágenes (interruptor{' '}
          <strong className="text-zinc-300">ES / EN</strong>). En inglés vacío, <code className="text-zinc-300">/en</code> usa español o{' '}
          <code className="text-zinc-300">doc-films</code> si el tráiler coincide. Imágenes y vídeo son comunes a ambos idiomas.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Común</h2>
        <label className="block max-w-xs">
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
      </section>

      <section className="space-y-4 rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Textos de la ficha</h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-500">
              {textLocale === 'es'
                ? 'Contenido para /es y respaldo si falta traducción en /en. Los géneros son una sola lista: en EN solo cambia cómo se lee el texto (traducción automática).'
                : 'Contenido para /en. Si queda vacío, el sitio muestra español (o doc si aplica). Los géneros son los mismos que en ES; acá ves las etiquetas en inglés.'}
            </p>
          </div>
          <div
            className="flex shrink-0 gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 p-1 sm:min-w-[11rem]"
            role="tablist"
            aria-label="Idioma de los textos"
          >
            <button
              type="button"
              role="tab"
              aria-selected={textLocale === 'es'}
              className={`flex flex-1 items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                textLocale === 'es'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
              onClick={() => setTextLocale('es')}
            >
              ES
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={textLocale === 'en'}
              className={`flex flex-1 items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                textLocale === 'en'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
              onClick={() => setTextLocale('en')}
            >
              EN
            </button>
          </div>
        </div>

        {textLocale === 'es' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Título</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className={fieldInput} />
              </label>
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Subtítulo</span>
                <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={fieldInput} />
              </label>
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Director</span>
                <input value={director} onChange={(e) => setDirector(e.target.value)} className={fieldInput} />
              </label>
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Duración</span>
                <input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className={fieldInput}
                  placeholder="Ej.: 2h 15m"
                />
              </label>
            </div>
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
            <EditorGenreField
              genres={genres}
              setGenres={setGenres}
              genreDraft={genreDraft}
              setGenreDraft={setGenreDraft}
              fieldLabel={fieldLabel}
              fieldInput={fieldInput}
              uiLocale="es"
              genreHeading="Géneros"
              suggestionsLabel="Sugerencias (clic para sumar o sacar)"
              hint="El primero es el género principal en las tarjetas. La misma lista se muestra en inglés en la pestaña EN."
              otherPlaceholder="Ej.: Ciencia ficción, Docudrama…"
            />
          </>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Title</span>
                <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={fieldInput} />
              </label>
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Subtitle</span>
                <input value={subtitleEn} onChange={(e) => setSubtitleEn(e.target.value)} className={fieldInput} />
              </label>
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Director</span>
                <input value={directorEn} onChange={(e) => setDirectorEn(e.target.value)} className={fieldInput} />
              </label>
              <label className="block sm:col-span-2">
                <span className={fieldLabel}>Runtime (EN)</span>
                <input
                  value={durationEn}
                  onChange={(e) => setDurationEn(e.target.value)}
                  className={fieldInput}
                  placeholder="e.g. 2h 15m — leave empty to reuse ES"
                />
              </label>
            </div>
            <label className="block">
              <span className={fieldLabel}>Synopsis</span>
              <textarea
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                rows={5}
                className={fieldInput}
              />
            </label>
            <label className="block">
              <span className={fieldLabel}>Cast</span>
              <textarea
                value={castTextEn}
                onChange={(e) => setCastTextEn(e.target.value)}
                rows={3}
                placeholder="e.g. Actor A, Actor B"
                className={fieldInput}
              />
            </label>
            <EditorGenreField
              genres={genres}
              setGenres={setGenres}
              genreDraft={genreDraft}
              setGenreDraft={setGenreDraft}
              fieldLabel={fieldLabel}
              fieldInput={fieldInput}
              uiLocale="en"
              genreHeading="Genres"
              suggestionsLabel="Suggestions (click to add or remove)"
              hint="Same list as in ES: labels are translated for display only. The first is the main genre on cards."
              otherPlaceholder="e.g. Sci-Fi, Docudrama…"
            />
          </>
        )}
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
            idealKind="poster"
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
            idealKind="banner"
            value={backdropUrl}
            onValueChange={setBackdropUrl}
            setMsg={setMsg}
            previewAspect="wide"
          />
        </div>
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

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/40 px-4 py-3">
        <input
          type="checkbox"
          checked={featuredOnHome}
          onChange={(e) => setFeaturedOnHome(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-600 text-brand-blue focus:ring-brand-blue/40"
        />
        <span className="text-sm text-zinc-300">
          Destacada en el home (se muestran hasta 2, con imagen y sinopsis)
        </span>
      </label>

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

      <section className="space-y-3 rounded-lg border border-zinc-800 p-4">
        <p className="text-sm font-semibold text-white">Galería</p>
        <AdminImageUploadOrUrl
          secret={secret}
          blobPrefix="films/img"
          label="Nueva foto"
          value={galleryDraft}
          onValueChange={setGalleryDraft}
          setMsg={setMsg}
          previewAspect="wide"
        />
        <button
          type="button"
          className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200"
          onClick={() => {
            const url = galleryDraft.trim();
            if (!url) return;
            setGallery((prev) => [...prev, url]);
            setGalleryDraft('');
          }}
        >
          Agregar a la galería
        </button>
        <ul className="grid gap-2 sm:grid-cols-3">
          {gallery.map((url) => (
            <li key={url} className="flex items-center justify-between gap-2 text-xs text-zinc-400">
              <span className="truncate">{url}</span>
              <button type="button" className="text-red-300" onClick={() => setGallery((p) => p.filter((u) => u !== url))}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      </section>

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
