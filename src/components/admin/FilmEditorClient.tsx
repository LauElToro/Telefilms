'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clapperboard,
  Eye,
  EyeOff,
  Globe2,
  Images,
  Info,
  Loader2,
  Lock,
  Plus,
  Save,
  Star,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';
import AdminActorPicker, { type PickedActor } from '@/components/admin/AdminActorPicker';
import AdminCountrySelect, { type CountryOption } from '@/components/admin/AdminCountrySelect';
import { Badge, Card, Field, Notice, Segmented, Switch, cx, ui } from '@/components/admin/ui';
import { editorTrailerValue, isPlayableTrailerUrl } from '@/lib/mediaUrl';
import { translateFilmGenreToEnglish } from '@/lib/filmGenresI18n';
import { homeSectionsIncludeFeatured } from '@/lib/cms/homeFeatured';
import { defaultCinemas } from '@/lib/cinemas';
import {
  CINEMA_SUGGESTIONS,
  normalizeTicketUrl,
  releaseDateToInput,
  ticketLinksFromJson,
  type TicketLink,
} from '@/lib/tickets';
import { LATAM_COUNTRIES, isCountryCode, regionForCountry, type ContentRegion } from '@/lib/countries';

const GENRE_SUGGESTIONS = [
  'Acción',
  'Animación',
  'Aventura',
  'Biografía',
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

const SYNOPSIS_MAX = 900;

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

function parseGenres(raw: string | null | undefined): string[] | null {
  if (!raw) return null;
  try {
    const g = JSON.parse(raw) as unknown;
    return Array.isArray(g) ? dedupeGenres(g.map(String)) : null;
  } catch {
    return null;
  }
}

function EditorGenreField({
  genres,
  setGenres,
  uiLocale,
  disabled,
}: {
  genres: string[];
  setGenres: React.Dispatch<React.SetStateAction<string[]>>;
  uiLocale: 'es' | 'en';
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState('');
  const displayLabel = (stored: string) => (uiLocale === 'en' ? translateFilmGenreToEnglish(stored) : stored);
  const selected = useMemo(() => new Set(genres.map((g) => g.toLowerCase())), [genres]);

  const toggle = (label: string) => {
    const key = label.toLowerCase();
    setGenres((prev) =>
      prev.some((g) => g.toLowerCase() === key) ? prev.filter((g) => g.toLowerCase() !== key) : [...prev, label],
    );
  };

  const promote = (index: number) => {
    if (index <= 0) return;
    setGenres((prev) => {
      const next = [...prev];
      const [x] = next.splice(index, 1);
      next.unshift(x);
      return next;
    });
  };

  const addCustom = () => {
    const g = draft.trim();
    if (!g) return;
    setGenres((prev) => dedupeGenres([...prev, g]));
    setDraft('');
  };

  return (
    <div className={cx('space-y-4', disabled && 'pointer-events-none opacity-60')}>
      <div>
        <p className={cx(ui.overline, 'mb-2')}>{uiLocale === 'en' ? 'Selected' : 'Elegidos'}</p>
        {genres.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {genres.map((g, i) => (
              <li
                key={`${g}-${i}`}
                className={cx(
                  'inline-flex h-8 max-w-full items-center gap-1 rounded-full border pl-3 pr-1 text-[13px] font-semibold',
                  i === 0 ? 'border-adm-accent/50 bg-adm-accent/12 text-adm-fg' : 'border-adm-line-strong bg-adm-raised text-adm-fg',
                )}
              >
                {i === 0 ? <Star className="h-3.5 w-3.5 shrink-0 fill-current text-adm-accent-fg" aria-label="Principal" /> : null}
                <span className="min-w-0 truncate">{displayLabel(g)}</span>
                {i > 0 ? (
                  <button
                    type="button"
                    title="Hacer principal"
                    onClick={() => promote(i)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-adm-subtle hover:bg-adm-card hover:text-adm-accent-fg"
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setGenres((prev) => prev.filter((_, k) => k !== i))}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-adm-subtle hover:bg-adm-card hover:text-adm-danger"
                  aria-label={`Quitar ${displayLabel(g)}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-adm-warn">
            {uiLocale === 'es' ? 'Sin géneros: al guardar se usa «General».' : 'No genres: «General» will be used.'}
          </p>
        )}
      </div>

      <div>
        <p className={cx(ui.overline, 'mb-2')}>{uiLocale === 'en' ? 'Suggestions' : 'Sugerencias'}</p>
        <div className="flex flex-wrap gap-1.5">
          {GENRE_SUGGESTIONS.map((g) => {
            const on = selected.has(g.toLowerCase());
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggle(g)}
                aria-pressed={on}
                className={cx(
                  'h-7 rounded-full border px-3 text-xs font-semibold transition-colors',
                  on
                    ? 'border-adm-accent/60 bg-adm-accent text-white'
                    : 'border-adm-line-strong text-adm-muted hover:border-adm-accent/40 hover:text-adm-fg',
                )}
              >
                {displayLabel(g)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          }}
          className={ui.input}
          placeholder={uiLocale === 'en' ? 'Other genre… e.g. Docudrama' : 'Otro género… ej. Docudrama'}
          aria-label={uiLocale === 'en' ? 'Other genre' : 'Otro género'}
        />
        <button type="button" onClick={addCustom} className={ui.btnSecondary} disabled={!draft.trim()}>
          <Plus className="h-4 w-4" />
          {uiLocale === 'en' ? 'Add' : 'Agregar'}
        </button>
      </div>
    </div>
  );
}

type OverrideRow = {
  title: string | null;
  subtitle: string | null;
  thumbnailUrl: string | null;
  backdropUrl: string | null;
  description: string | null;
  castText: string | null;
  director: string | null;
  duration: string | null;
  genresJson: string | null;
  youtubeTrailerId: string | null;
  videoUrl: string | null;
  releaseDate: string | null;
  ticketsJson: string | null;
  hidden: boolean;
};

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
  youtubeTrailerId: string | null;
  actors?: { id: string; name: string }[];
  published: boolean;
  homeSectionsJson?: string;
  publishFrom: string | null;
  publishTo: string | null;
  gallery?: { url: string }[];
  countryOverrides?: OverrideRow[];
  country?: string | null;
  region: string;
  releaseDate: string | null;
  ticketsJson: string;
};

/**
 * `country` solo viene para usuarios de un país: en las películas regionales editan su versión;
 * las películas propias de su país las editan completas.
 */
export type FilmEditorViewer = {
  country: string | null;
  countryLabel: string | null;
  fields: string[];
  countryChoices: CountryOption[];
  /** Región fija del usuario. Null: puede elegir (superadmin). */
  region: ContentRegion | null;
};

type Props = { secret: string; filmId?: string; viewer: FilmEditorViewer };

type Tab = 'ficha' | 'reparto' | 'medios' | 'estreno' | 'publicacion';

const REGION_LABELS: Record<ContentRegion, string> = { LATAM: 'Latinoamérica', EU: 'España' };

type TicketRow = TicketLink & { key: number };

let ticketKey = 0;
const toTicketRows = (links: TicketLink[]): TicketRow[] => links.map((l) => ({ ...l, key: ++ticketKey }));

function TicketLinksField({
  rows,
  setRows,
  suggestions,
}: {
  rows: TicketRow[];
  setRows: React.Dispatch<React.SetStateAction<TicketRow[]>>;
  suggestions: TicketLink[];
}) {
  const used = new Set(rows.map((r) => r.name.trim().toLowerCase()));
  const pending = suggestions.filter((s) => s.name.trim() && !used.has(s.name.trim().toLowerCase()));
  const update = (key: number, patch: Partial<TicketLink>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-4">
      {rows.length ? (
        <ul className="space-y-2">
          {rows.map((r) => {
            const badUrl = r.url.trim() !== '' && !normalizeTicketUrl(r.url);
            return (
              <li key={r.key} className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                <input
                  value={r.name}
                  onChange={(e) => update(r.key, { name: e.target.value })}
                  className={ui.input}
                  placeholder="Cine"
                  aria-label="Nombre del cine"
                />
                <input
                  value={r.url}
                  onChange={(e) => update(r.key, { url: e.target.value })}
                  className={cx(ui.input, badUrl && 'border-adm-danger')}
                  placeholder="https://… página de la película en el cine"
                  aria-label={`Link de ${r.name || 'el cine'}`}
                  inputMode="url"
                />
                <button
                  type="button"
                  onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
                  className={ui.iconBtn}
                  aria-label={`Quitar ${r.name || 'cine'}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-adm-muted">Sin cines cargados: la ficha no muestra «Compra tus boletos».</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {pending.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => setRows((prev) => [...prev, { name: s.name, url: s.url, key: ++ticketKey }])}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-adm-line-strong px-3 text-xs font-semibold text-adm-muted transition-colors hover:border-adm-accent/40 hover:text-adm-fg"
          >
            <Plus className="h-3 w-3" />
            {s.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, { name: '', url: '', key: ++ticketKey }])}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-dashed border-adm-line-strong px-3 text-xs font-semibold text-adm-muted hover:text-adm-fg"
        >
          <Plus className="h-3 w-3" />
          Otro cine
        </button>
      </div>
      <p className="text-xs text-adm-subtle">Solo se muestran los cines con nombre y un link válido.</p>
    </div>
  );
}

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function isoToLocal(v: string | null): string {
  if (!v) return '';
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? toLocalInputValue(d) : '';
}

function namesToActors(raw: string): PickedActor[] {
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => ({ name }));
}

const ERRORS: Record<string, string> = {
  forbidden: 'Tu usuario no tiene permiso para esta acción.',
  forbidden_region: 'Esta película pertenece a otra región.',
  invalid_country: 'Elegí un país de tu región.',
  invalid_json: 'No se pudo enviar el formulario.',
};

function PreviewCard({
  title,
  subtitle,
  year,
  duration,
  director,
  genres,
  description,
  actors,
  thumbnailUrl,
  backdropUrl,
  hasTrailer,
  statusBadge,
}: {
  title: string;
  subtitle: string;
  year: string;
  duration: string;
  director: string;
  genres: string[];
  description: string;
  actors: PickedActor[];
  thumbnailUrl: string;
  backdropUrl: string;
  hasTrailer: boolean;
  statusBadge: React.ReactNode;
}) {
  const meta = [year, duration, director && `Dir. ${director}`].filter(Boolean).join(' · ');
  return (
    <div className={cx(ui.card, 'overflow-hidden')}>
      <div className="relative aspect-video bg-adm-raised">
        {backdropUrl.trim() ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdropUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-adm-subtle">Sin imagen de fondo</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-adm-card via-adm-card/30 to-transparent" />
        <div className="absolute right-3 top-3">{statusBadge}</div>
      </div>
      <div className="relative -mt-14 flex items-end gap-3 px-4">
        {thumbnailUrl.trim() ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailUrl}
            alt=""
            className="aspect-[2/3] w-[84px] shrink-0 rounded-[10px] border border-adm-line object-cover shadow-xl"
          />
        ) : (
          <div className="flex aspect-[2/3] w-[84px] shrink-0 items-center justify-center rounded-[10px] border border-dashed border-adm-line-strong bg-adm-raised text-adm-subtle">
            <Clapperboard className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 pb-1">
          <p className="line-clamp-2 text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-adm-fg">
            {title.trim() || 'Sin título'}
          </p>
          {subtitle.trim() ? <p className="mt-0.5 truncate text-xs text-adm-muted">{subtitle}</p> : null}
        </div>
      </div>
      <div className="space-y-3 p-4">
        {meta ? <p className="text-xs font-medium text-adm-muted">{meta}</p> : null}
        {genres.length ? (
          <div className="flex flex-wrap gap-1.5">
            {genres.slice(0, 4).map((g) => (
              <span key={g} className="rounded-full border border-adm-line-strong px-2 py-0.5 text-[11px] font-semibold text-adm-muted">
                {g}
              </span>
            ))}
          </div>
        ) : null}
        <p className="line-clamp-5 text-[13px] leading-relaxed text-adm-muted">
          {description.trim() || 'La sinopsis aparece acá.'}
        </p>
        {actors.length ? (
          <p className="text-xs text-adm-muted">
            <span className="font-semibold text-adm-fg">Reparto: </span>
            {actors
              .slice(0, 4)
              .map((a) => a.name)
              .join(', ')}
            {actors.length > 4 ? ` y ${actors.length - 4} más` : ''}
          </p>
        ) : null}
        {hasTrailer ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-adm-accent-fg">
            <Eye className="h-3.5 w-3.5" /> Tráiler cargado
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default function FilmEditorClient({ secret, filmId, viewer }: Props) {
  const router = useRouter();
  const [contentCountry, setContentCountry] = useState(viewer.country && !filmId ? viewer.country : '');
  const [region, setRegion] = useState<ContentRegion>(viewer.region ?? 'LATAM');
  const ownCountryFilm = Boolean(viewer.country) && contentCountry === viewer.country;
  const countryMode = Boolean(viewer.country) && !ownCountryFilm;
  const canEdit = (field: string) => !countryMode || viewer.fields.includes(field);

  const [loading, setLoading] = useState(!!filmId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('ficha');

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [director, setDirector] = useState('');
  const [duration, setDuration] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [backdropUrl, setBackdropUrl] = useState('');
  const [genres, setGenres] = useState<string[]>(['Drama']);
  const [description, setDescription] = useState('');
  const [actors, setActors] = useState<PickedActor[]>([]);

  const [titleEn, setTitleEn] = useState('');
  const [subtitleEn, setSubtitleEn] = useState('');
  const [directorEn, setDirectorEn] = useState('');
  const [durationEn, setDurationEn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [hiddenInCountry, setHiddenInCountry] = useState(false);
  const [featuredOnHome, setFeaturedOnHome] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [publishFrom, setPublishFrom] = useState('');
  const [publishTo, setPublishTo] = useState('');
  const [gallery, setGallery] = useState<string[]>([]);
  const [galleryDraft, setGalleryDraft] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [catalog, setCatalog] = useState<TicketLink[]>([]);
  const [textLocale, setTextLocale] = useState<'es' | 'en'>('es');
  const ticketCountry = viewer.country ?? (contentCountry || (region === 'EU' ? 'ES' : ''));

  useEffect(() => {
    if (!filmId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/films/${filmId}`, { credentials: 'include' });
        if (!res.ok) {
          router.replace(`/admin/${secret}/films`);
          return;
        }
        const { item } = (await res.json()) as { item: FilmRow };
        if (cancelled) return;
        setContentCountry(item.country ?? '');
        setRegion(item.region === 'EU' ? 'EU' : 'LATAM');
        const overrideMode = Boolean(viewer.country) && item.country !== viewer.country;
        const ov = overrideMode ? item.countryOverrides?.[0] : undefined;
        const pick = <T,>(o: T | null | undefined, base: T): T => (o !== null && o !== undefined ? o : base);

        setTitle(pick(ov?.title, item.title));
        setSubtitle(pick(ov?.subtitle, item.subtitle ?? ''));
        setYear(String(item.year));
        setDirector(pick(ov?.director, item.director));
        setDuration(pick(ov?.duration, item.duration ?? ''));
        setThumbnailUrl(pick(ov?.thumbnailUrl, item.thumbnailUrl));
        setBackdropUrl(pick(ov?.backdropUrl, item.backdropUrl));
        setGenres(parseGenres(ov?.genresJson) ?? parseGenres(item.genresJson) ?? ['General']);
        setDescription(pick(ov?.description, item.description));
        setDescriptionEn(item.descriptionEn ?? '');
        setActors(
          ov?.castText != null
            ? namesToActors(ov.castText)
            : item.actors?.length
              ? item.actors
              : namesToActors(item.castText ?? ''),
        );
        setTitleEn(item.titleEn ?? '');
        setSubtitleEn(item.subtitleEn ?? '');
        setDirectorEn(item.directorEn ?? '');
        setDurationEn(item.durationEn ?? '');
        const useOverride = Boolean(ov && (ov.youtubeTrailerId || ov.videoUrl));
        setVideoUrl(
          editorTrailerValue(
            useOverride ? ov?.videoUrl : item.videoUrl,
            useOverride ? ov?.youtubeTrailerId : item.youtubeTrailerId,
          ),
        );
        setPublished(item.published);
        setHiddenInCountry(Boolean(ov?.hidden));
        setFeaturedOnHome(homeSectionsIncludeFeatured(item.homeSectionsJson));
        setScheduleEnabled(Boolean(item.publishFrom || item.publishTo));
        setPublishFrom(isoToLocal(item.publishFrom));
        setPublishTo(isoToLocal(item.publishTo));
        setGallery((item.gallery ?? []).map((g) => g.url).filter(Boolean));
        setReleaseDate(releaseDateToInput(ov?.releaseDate ?? item.releaseDate));
        setTickets(toTicketRows(ticketLinksFromJson(overrideMode ? ov?.ticketsJson : item.ticketsJson)));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filmId, secret, router, viewer.country]);

  useEffect(() => {
    if (!isCountryCode(ticketCountry)) {
      setCatalog([]);
      return;
    }
    setCatalog(defaultCinemas(ticketCountry));
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/cinemas?country=${ticketCountry}`, { credentials: 'include' });
        if (!res.ok) return;
        const data = (await res.json()) as { cinemas?: TicketLink[] };
        if (!cancelled && Array.isArray(data.cinemas)) setCatalog(data.cinemas);
      } catch {
        /* queda la lista inicial */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [secret, ticketCountry]);

  const values = useMemo(
    () => ({
      title,
      subtitle,
      year,
      director,
      duration,
      thumbnailUrl,
      backdropUrl,
      genres: JSON.stringify(genres),
      description,
      actors: actors.map((a) => a.name).join('|'),
      titleEn,
      subtitleEn,
      directorEn,
      durationEn,
      descriptionEn,
      videoUrl,
      published,
      hiddenInCountry,
      featuredOnHome,
      scheduleEnabled,
      publishFrom,
      publishTo,
      gallery: gallery.join('|'),
      contentCountry,
      region,
      releaseDate,
      tickets: JSON.stringify(tickets.map(({ name, url }) => ({ name, url }))),
    }),
    [
      contentCountry,
      region,
      releaseDate,
      tickets,
      title,
      subtitle,
      year,
      director,
      duration,
      thumbnailUrl,
      backdropUrl,
      genres,
      description,
      actors,
      titleEn,
      subtitleEn,
      directorEn,
      durationEn,
      descriptionEn,
      videoUrl,
      published,
      hiddenInCountry,
      featuredOnHome,
      scheduleEnabled,
      publishFrom,
      publishTo,
      gallery,
    ],
  );

  const [initial, setInitial] = useState<typeof values | null>(null);
  useEffect(() => {
    if (!loading && initial === null) setInitial(values);
  }, [loading, initial, values]);

  const changed = useMemo(() => {
    if (!initial) return new Set<string>();
    return new Set((Object.keys(values) as (keyof typeof values)[]).filter((k) => values[k] !== initial[k]));
  }, [values, initial]);
  const dirty = changed.size > 0;

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  async function remove() {
    if (!filmId || !window.confirm('¿Eliminar esta película de forma permanente?')) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/films/${filmId}`, { method: 'DELETE', credentials: 'include' });
      if (!res.ok) {
        setMsg('No se pudo eliminar.');
        return;
      }
      setInitial(values);
      router.push(`/admin/${secret}/films`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  function countryPayload(): Record<string, unknown> {
    const p: Record<string, unknown> = {};
    const map: [keyof typeof values, string, () => unknown][] = [
      ['title', 'title', () => title],
      ['subtitle', 'subtitle', () => subtitle],
      ['director', 'director', () => director],
      ['duration', 'duration', () => duration],
      ['thumbnailUrl', 'image', () => thumbnailUrl],
      ['backdropUrl', 'backdrop', () => backdropUrl],
      ['description', 'description', () => description],
      ['genres', 'genres', () => dedupeGenres(genres)],
      ['actors', 'cast', () => actors],
      ['videoUrl', 'trailer', () => videoUrl.trim() || null],
      ['hiddenInCountry', 'visibility', () => hiddenInCountry],
    ];
    for (const [key, field, get] of map) {
      if (!changed.has(key) || !canEdit(field)) continue;
      p[key === 'hiddenInCountry' ? 'hidden' : key] = get();
    }
    if (changed.has('releaseDate')) p.releaseDate = releaseDate || null;
    if (changed.has('tickets')) p.tickets = ticketsPayload();
    return p;
  }

  function ticketsPayload(): TicketLink[] {
    return tickets
      .map((t) => ({ name: t.name.trim(), url: normalizeTicketUrl(t.url) ?? '' }))
      .filter((t) => t.name && t.url);
  }

  async function save() {
    if (saving) return;
    setMsg(null);
    if (!title.trim()) {
      setTab('ficha');
      setMsg('El título es obligatorio.');
      return;
    }
    if (scheduleEnabled && !publishFrom.trim()) {
      setTab('publicacion');
      setMsg('Elegí desde cuándo se publica, o desactivá «Programar publicación».');
      return;
    }
    const badTicket = tickets.find((t) => (t.name.trim() || t.url.trim()) && (!t.name.trim() || !normalizeTicketUrl(t.url)));
    if (badTicket) {
      setTab('estreno');
      setMsg(`Revisá el cine «${badTicket.name.trim() || 'sin nombre'}»: necesita nombre y un link válido.`);
      return;
    }
    const y = Math.round(Number(year));
    const yearNorm = Number.isFinite(y) ? Math.min(2100, Math.max(1000, y)) : new Date().getFullYear();
    const payload = countryMode
      ? countryPayload()
      : {
          title,
          subtitle: subtitle || undefined,
          year: yearNorm,
          director,
          duration,
          durationEn: durationEn.trim() || null,
          thumbnailUrl,
          backdropUrl,
          genres: dedupeGenres(genres),
          description,
          descriptionEn,
          actors,
          titleEn: titleEn.trim() || null,
          subtitleEn: subtitleEn.trim() || null,
          directorEn: directorEn.trim() || null,
          videoUrl: videoUrl.trim() || null,
          published,
          featuredOnHome,
          publishFrom: scheduleEnabled ? publishFrom.trim() || null : null,
          publishTo: scheduleEnabled ? publishTo.trim() || null : null,
          gallery,
          releaseDate: releaseDate || null,
          tickets: ticketsPayload(),
          ...(viewer.country ? {} : { country: contentCountry, region }),
        };

    setSaving(true);
    try {
      const res = await fetch(filmId ? `/api/admin/${secret}/films/${filmId}` : `/api/admin/${secret}/films`, {
        method: filmId ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg((j.error && ERRORS[j.error]) ?? j.error ?? 'Error al guardar.');
        return;
      }
      setInitial(values);
      router.push(`/admin/${secret}/films`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const saveRef = useRef(save);
  saveRef.current = save;
  const onKey = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      void saveRef.current();
    }
  }, []);
  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKey]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-14 animate-pulse rounded-[14px] bg-adm-card" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[480px] animate-pulse rounded-[18px] bg-adm-card" />
          <div className="h-[420px] animate-pulse rounded-[18px] bg-adm-card" />
        </div>
      </div>
    );
  }

  const isNew = !filmId;
  const lockedHint = (field: string) =>
    !canEdit(field) ? (
      <span className="inline-flex items-center gap-1 text-adm-subtle">
        <Lock className="h-3 w-3" /> Sin permiso para este campo
      </span>
    ) : undefined;

  const visibleNow = countryMode ? published && !hiddenInCountry : published;
  const statusBadge = visibleNow ? (
    <Badge tone="ok" dot>
      {scheduleEnabled ? 'Programada' : 'Publicada'}
    </Badge>
  ) : (
    <Badge tone="warn" dot>
      {countryMode && hiddenInCountry ? `Oculta en ${viewer.countryLabel}` : 'Borrador'}
    </Badge>
  );

  const trailerOk = isPlayableTrailerUrl(videoUrl);
  const checklist: { label: string; ok: boolean; tab: Tab }[] = [
    { label: 'Título', ok: Boolean(title.trim()), tab: 'ficha' },
    { label: 'Sinopsis', ok: description.trim().length >= 40, tab: 'ficha' },
    { label: 'Póster', ok: Boolean(thumbnailUrl.trim()), tab: 'medios' },
    { label: 'Imagen de fondo', ok: Boolean(backdropUrl.trim()), tab: 'medios' },
    { label: 'Tráiler', ok: trailerOk, tab: 'medios' },
    { label: 'Reparto', ok: actors.length > 0, tab: 'reparto' },
  ];
  if (!countryMode) checklist.splice(2, 0, { label: 'Textos en inglés', ok: Boolean(titleEn.trim() && descriptionEn.trim()), tab: 'ficha' });
  const done = checklist.filter((c) => c.ok).length;

  const tabs: { value: Tab; label: string }[] = [
    { value: 'ficha', label: 'Ficha' },
    { value: 'reparto', label: `Reparto${actors.length ? ` · ${actors.length}` : ''}` },
    { value: 'medios', label: 'Imágenes y tráiler' },
    { value: 'estreno', label: 'Estreno y cines' },
    { value: 'publicacion', label: 'Publicación' },
  ];

  const regionCountries = viewer.countryChoices.filter((c) => regionForCountry(c.code) === region);
  const fallbackNames = isCountryCode(ticketCountry)
    ? CINEMA_SUGGESTIONS[ticketCountry]
    : [...new Set(LATAM_COUNTRIES.flatMap((c) => CINEMA_SUGGESTIONS[c]))];
  const cinemaSuggestions: TicketLink[] = catalog.length
    ? catalog
    : fallbackNames.map((name) => ({ name, url: '' }));
  const ticketScopeLabel = countryMode
    ? viewer.countryLabel
    : ticketCountry
      ? (viewer.countryChoices.find((c) => c.code === ticketCountry)?.label ?? ticketCountry)
      : null;

  return (
    <div>
      <div className="sticky top-[60px] z-20 -mx-4 -mt-7 mb-6 border-b border-adm-line bg-adm-header px-4 py-3 backdrop-blur-xl sm:-mx-[26px] sm:px-[26px]">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/admin/${secret}/films`} className={ui.iconBtn} aria-label="Volver a Películas">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-extrabold tracking-[-0.02em] text-adm-fg">
              {isNew ? 'Nueva película' : title.trim() || 'Sin título'}
            </p>
            <p className="flex items-center gap-2 text-xs text-adm-muted">
              {dirty ? (
                <span className="inline-flex items-center gap-1 font-semibold text-adm-warn">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" /> Cambios sin guardar
                </span>
              ) : (
                <span>{isNew ? 'Completá la ficha y guardá' : 'Todo guardado'}</span>
              )}
              <span className="hidden text-adm-subtle sm:inline">· Ctrl+S para guardar</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {filmId && !countryMode ? (
              <button type="button" onClick={() => void remove()} disabled={saving} className={ui.btnDanger}>
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Eliminar</span>
              </button>
            ) : null}
            <Link href={`/admin/${secret}/films`} className={cx(ui.btnGhost, 'hidden sm:inline-flex')}>
              Cancelar
            </Link>
            <button type="button" onClick={() => void save()} disabled={saving} className={ui.btnPrimary}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Guardando…' : isNew ? 'Crear película' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>

      {countryMode ? (
        <div className="mb-5">
          <Notice icon={Info} title={`Estás editando la versión de ${viewer.countryLabel}`}>
            Lo que cambies se ve solo en {viewer.countryLabel}. Lo que dejes igual se sigue tomando de la ficha regional.
          </Notice>
        </div>
      ) : ownCountryFilm ? (
        <div className="mb-5">
          <Notice icon={Info} title={`Película propia de ${viewer.countryLabel}`}>
            Se ve solo en {viewer.countryLabel}. Ningún otro país la ve.
          </Notice>
        </div>
      ) : null}

      {msg ? (
        <div className="mb-5">
          <Notice tone="danger" title={msg} />
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Segmented label="Secciones de la ficha" value={tab} onChange={setTab} options={tabs} />

          {tab === 'ficha' ? (
            <>
              {!countryMode ? (
                <Card title="Dónde se ve" icon={Globe2} description="Cada región tiene su propio catálogo: no se cruzan.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Región"
                      hint={
                        viewer.region
                          ? 'Tu usuario carga solo en esta región.'
                          : filmId && changed.has('region')
                            ? 'Al cambiar de región, la película sale del carrusel de la portada.'
                            : undefined
                      }
                    >
                      {viewer.region ? (
                        <p className={cx(ui.input, 'flex items-center gap-2 bg-adm-raised/60 text-adm-muted')}>
                          <Lock className="h-4 w-4 shrink-0" aria-hidden />
                          {REGION_LABELS[viewer.region]}
                        </p>
                      ) : (
                        <Segmented
                          label="Región"
                          value={region}
                          onChange={(r) => {
                            setRegion(r);
                            if (contentCountry && regionForCountry(contentCountry) !== r) setContentCountry('');
                          }}
                          options={[
                            { value: 'LATAM', label: REGION_LABELS.LATAM },
                            { value: 'EU', label: REGION_LABELS.EU },
                          ]}
                        />
                      )}
                    </Field>
                    <AdminCountrySelect
                      value={contentCountry}
                      onChange={(code) => {
                        setContentCountry(code);
                        if (code) setRegion(regionForCountry(code));
                      }}
                      options={regionCountries}
                      lockedLabel={ownCountryFilm ? viewer.countryLabel : null}
                    />
                  </div>
                </Card>
              ) : null}

              <Card
                title="Datos de la película"
                description={
                  textLocale === 'es'
                    ? 'Se muestran en /es y como respaldo si falta la traducción.'
                    : 'Para /en. Si queda vacío, el sitio usa el texto en español.'
                }
                actions={
                  countryMode ? null : (
                    <div style={{ display: 'none' }}>
                      <Segmented
                        size="sm"
                        label="Idioma de los textos"
                        value={textLocale}
                        onChange={setTextLocale}
                        options={[
                          { value: 'es', label: 'Español' },
                          { value: 'en', label: 'English' },
                        ]}
                      />
                    </div>
                  )
                }
              >
                {textLocale === 'es' || countryMode ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Título" required className="sm:col-span-2" hint={lockedHint('title')} count={title.length}>
                      <input value={title} onChange={(e) => setTitle(e.target.value)} className={ui.input} disabled={!canEdit('title')} />
                    </Field>
                    <Field label="Subtítulo" optional className="sm:col-span-2" hint={lockedHint('subtitle')}>
                      <input
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        className={ui.input}
                        disabled={!canEdit('subtitle')}
                      />
                    </Field>
                    <Field label="Director" hint={lockedHint('director')}>
                      <input
                        value={director}
                        onChange={(e) => setDirector(e.target.value)}
                        className={ui.input}
                        disabled={!canEdit('director')}
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Año" required hint={countryMode ? 'Lo define la región' : undefined}>
                        <input
                          value={year}
                          onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          inputMode="numeric"
                          placeholder="2026"
                          className={ui.input}
                          disabled={countryMode}
                        />
                      </Field>
                      <Field label="Duración" hint={lockedHint('duration')}>
                        <input
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          className={ui.input}
                          placeholder="2h 15m"
                          disabled={!canEdit('duration')}
                        />
                      </Field>
                    </div>
                    <Field
                      label="Sinopsis"
                      className="sm:col-span-2"
                      count={description.length}
                      max={SYNOPSIS_MAX}
                      hint={lockedHint('description')}
                    >
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={6}
                        className={ui.textarea}
                        disabled={!canEdit('description')}
                      />
                    </Field>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Title" optional className="sm:col-span-2" count={titleEn.length}>
                      <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={ui.input} placeholder={title} />
                    </Field>
                    <Field label="Subtitle" optional className="sm:col-span-2">
                      <input value={subtitleEn} onChange={(e) => setSubtitleEn(e.target.value)} className={ui.input} placeholder={subtitle} />
                    </Field>
                    <Field label="Director" optional>
                      <input value={directorEn} onChange={(e) => setDirectorEn(e.target.value)} className={ui.input} placeholder={director} />
                    </Field>
                    <Field label="Runtime" optional>
                      <input value={durationEn} onChange={(e) => setDurationEn(e.target.value)} className={ui.input} placeholder={duration || '2h 15m'} />
                    </Field>
                    <Field label="Synopsis" optional className="sm:col-span-2" count={descriptionEn.length} max={SYNOPSIS_MAX}>
                      <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} rows={6} className={ui.textarea} />
                    </Field>
                  </div>
                )}
              </Card>

              <Card
                title={textLocale === 'en' && !countryMode ? 'Genres' : 'Géneros'}
                description="El primero es el principal y se muestra en las tarjetas. Es la misma lista en los dos idiomas."
              >
                <EditorGenreField
                  genres={genres}
                  setGenres={setGenres}
                  uiLocale={countryMode ? 'es' : textLocale}
                  disabled={!canEdit('genres')}
                />
              </Card>
            </>
          ) : null}

          {tab === 'reparto' ? (
            <Card
              title="Reparto"
              description="Elegí actores ya cargados o creá nuevos. El orden es el que se ve en la ficha."
            >
              {!canEdit('cast') ? (
                <p className="mb-3 inline-flex items-center gap-1 text-xs text-adm-subtle">
                  <Lock className="h-3 w-3" /> Sin permiso para editar el reparto
                </p>
              ) : null}
              <AdminActorPicker secret={secret} value={actors} onChange={setActors} disabled={!canEdit('cast')} />
            </Card>
          ) : null}

          {tab === 'medios' ? (
            <>
              <Card title="Imágenes" description="Se optimizan a WebP al subirlas.">
                <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
                  <AdminImageUploadOrUrl
                    key={`thumb-${filmId ?? 'new'}`}
                    secret={secret}
                    blobPrefix="films/img"
                    label="Póster"
                    idealKind="poster"
                    value={thumbnailUrl}
                    onValueChange={setThumbnailUrl}
                    setMsg={setMsg}
                    previewAspect="poster"
                    disabled={!canEdit('image')}
                    required
                  />
                  <AdminImageUploadOrUrl
                    key={`backdrop-${filmId ?? 'new'}`}
                    secret={secret}
                    blobPrefix="films/img"
                    label="Fondo"
                    hint="Para el encabezado de la ficha"
                    idealKind="banner"
                    value={backdropUrl}
                    onValueChange={setBackdropUrl}
                    setMsg={setMsg}
                    previewAspect="wide"
                    disabled={!canEdit('backdrop')}
                  />
                </div>
              </Card>

              <Card>
                <AdminVideoUrlOrUpload
                  key={`video-${filmId ?? 'new'}`}
                  secret={secret}
                  value={videoUrl}
                  onValueChange={setVideoUrl}
                  setMsg={setMsg}
                  disabled={!canEdit('trailer')}
                />
              </Card>

              {!countryMode ? (
                <Card
                  title="Galería"
                  icon={Images}
                  description={`${gallery.length} ${gallery.length === 1 ? 'foto' : 'fotos'} · stills horizontales 16:9. El póster no se suma solo.`}
                >
                  {gallery.length ? (
                    <ul className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                      {gallery.map((url) => (
                        <li key={url} className="group relative overflow-hidden rounded-[12px] border border-adm-line bg-adm-raised">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setGallery((p) => p.filter((u) => u !== url))}
                            className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition-opacity hover:bg-red-600 focus:opacity-100 group-hover:opacity-100"
                            aria-label="Quitar de la galería"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <AdminImageUploadOrUrl
                    secret={secret}
                    blobPrefix="films/img"
                    label="Agregar foto"
                    value={galleryDraft}
                    onValueChange={setGalleryDraft}
                    setMsg={setMsg}
                    previewAspect="wide"
                  />
                  {galleryDraft.trim() ? (
                    <button
                      type="button"
                      className={cx(ui.btnPrimary, 'mt-3')}
                      onClick={() => {
                        const url = galleryDraft.trim();
                        if (!url) return;
                        setGallery((prev) => (prev.includes(url) ? prev : [...prev, url]));
                        setGalleryDraft('');
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Agregar a la galería
                    </button>
                  ) : null}
                </Card>
              ) : null}
            </>
          ) : null}

          {tab === 'estreno' ? (
            <>
              {!countryMode && !contentCountry && region === 'LATAM' ? (
                <Notice icon={Info} title="Cada país carga su fecha y sus cines">
                  La fecha de acá se ve en los países que no cargaron la suya. Los cines se cargan en{' '}
                  <Link href={`/admin/${secret}/cinemas`} className="font-semibold text-adm-fg underline-offset-2 hover:underline">
                    Cines
                  </Link>{' '}
                  y se ven en todas las fichas de ese país. Los links de abajo quedan para un país que todavía no tiene lista.
                </Notice>
              ) : null}
              <Card
                title="Fecha de estreno"
                icon={CalendarDays}
                description={
                  ticketScopeLabel
                    ? `Se muestra en la ficha de ${ticketScopeLabel}, debajo de «Dirección».`
                    : 'Se muestra en la ficha, debajo de «Dirección».'
                }
              >
                <div className="flex flex-wrap items-end gap-3">
                  <Field label="Estreno en cines" optional>
                    <input
                      type="date"
                      value={releaseDate}
                      onChange={(e) => setReleaseDate(e.target.value)}
                      className={cx(ui.input, 'w-auto')}
                    />
                  </Field>
                  {releaseDate ? (
                    <button type="button" onClick={() => setReleaseDate('')} className={cx(ui.btnGhost, ui.btnSm)}>
                      Quitar fecha
                    </button>
                  ) : null}
                </div>
                {countryMode ? (
                  <p className={cx(ui.hint, 'mt-2')}>Sin fecha propia, se usa la de la ficha regional.</p>
                ) : null}
              </Card>
              {isCountryCode(ticketCountry) && catalog.length > 0 ? (
                <Notice icon={Ticket} title={`Cines de ${ticketScopeLabel ?? ticketCountry}`}>
                  {catalog.map((c) => c.name).join(', ')}. Se ven en esta ficha para quien entra desde ese país.{' '}
                  <Link href={`/admin/${secret}/cinemas`} className="font-semibold text-adm-fg underline-offset-2 hover:underline">
                    Editar cines
                  </Link>
                  . Los links de abajo son solo para esta película: si los cargás, reemplazan esa lista.
                </Notice>
              ) : null}
              <Card
                title="Links de esta película"
                icon={Ticket}
                description={
                  isCountryCode(ticketCountry)
                    ? `Opcional. Si el cine publica la página de esta película en ${ticketScopeLabel ?? 'el país'}, pegá ese link.`
                    : 'Respaldo para los países que todavía no cargaron sus cines. Actualizalo cuando el cine publique los horarios.'
                }
              >
                <TicketLinksField rows={tickets} setRows={setTickets} suggestions={cinemaSuggestions} />
              </Card>
            </>
          ) : null}

          {tab === 'publicacion' ? (
            <Card title="Publicación" icon={CalendarClock} description="Cuándo y dónde se ve esta película.">
              <div className="space-y-3">
                {countryMode ? (
                  <Switch
                    checked={!hiddenInCountry}
                    onChange={(v) => setHiddenInCountry(!v)}
                    disabled={!canEdit('visibility')}
                    label={`Visible en ${viewer.countryLabel}`}
                    description={
                      published
                        ? 'Si la apagás, la película deja de verse solo en tu país.'
                        : 'La región todavía no la publicó: no se ve en ningún país.'
                    }
                  />
                ) : (
                  <>
                    <Switch
                      checked={published}
                      onChange={setPublished}
                      label="Publicada"
                      description="Visible en la web. Apagada queda como borrador."
                    />
                    <Switch
                      checked={featuredOnHome}
                      onChange={setFeaturedOnHome}
                      label="Destacada en la portada"
                      description="Se muestran hasta 2 destacadas, con imagen y sinopsis."
                    />
                    <Switch
                      checked={scheduleEnabled}
                      onChange={(on) => {
                        setScheduleEnabled(on);
                        if (!on) setPublishFrom('');
                        if (on && !publishFrom.trim()) setPublishFrom(toLocalInputValue(new Date()));
                      }}
                      label="Programar publicación"
                      description="Elegí un rango de fechas. Fuera de ese rango no se muestra."
                    />
                    {scheduleEnabled ? (
                      <div className="grid gap-4 rounded-[12px] border border-adm-line p-4 sm:grid-cols-2">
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
                  </>
                )}
              </div>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[140px]">
          <p className={ui.overline}>Así se va a ver</p>
          <PreviewCard
            title={title}
            subtitle={subtitle}
            year={year}
            duration={duration}
            director={director}
            genres={genres}
            description={description}
            actors={actors}
            thumbnailUrl={thumbnailUrl}
            backdropUrl={backdropUrl}
            hasTrailer={trailerOk}
            statusBadge={statusBadge}
          />
          <div className={cx(ui.card, 'p-4')}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-bold text-adm-fg">Ficha completa</p>
              <span className="text-xs font-bold tabular-nums text-adm-muted">
                {done}/{checklist.length}
              </span>
            </div>
            <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-adm-raised">
              <div
                className="h-full rounded-full bg-adm-accent transition-[width]"
                style={{ width: `${(done / checklist.length) * 100}%` }}
              />
            </div>
            <ul className="space-y-0.5">
              {checklist.map((c) => (
                <li key={c.label}>
                  <button
                    type="button"
                    onClick={() => setTab(c.tab)}
                    className="flex w-full items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[13px] hover:bg-adm-raised"
                  >
                    {c.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-adm-ok" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-adm-subtle" />
                    )}
                    <span className={c.ok ? 'text-adm-muted line-through decoration-adm-subtle/50' : 'text-adm-fg'}>{c.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {countryMode && hiddenInCountry ? (
            <p className="flex items-center gap-1.5 text-xs text-adm-warn">
              <EyeOff className="h-3.5 w-3.5" /> Oculta en {viewer.countryLabel}
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
