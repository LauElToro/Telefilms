'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  ImagePlus,
  Link2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminVideoUrlOrUpload from '@/components/admin/AdminVideoUrlOrUpload';
import AdminCountrySelect, { type CountryOption } from '@/components/admin/AdminCountrySelect';
import { Badge, Card, EmptyState, Field, Notice, PageHeader, Segmented, cx, ui } from '@/components/admin/ui';
import { BANNER_SECONDS_MAX, BANNER_SECONDS_MIN, DEFAULT_BANNER_SECONDS, HERO_REGIONAL_MAX } from '@/lib/heroCarousel';

export type BannerFilmRow = {
  id: string;
  title: string;
  year: number;
  thumbnailUrl: string;
  published: boolean;
  bannerOrder: number | null;
  bannerSeconds: number | null;
  country: string | null;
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
  bannerSeconds: number | null;
  country: string | null;
};

export type CountrySlotRow = { country: string; filmId: string | null; bannerId: string | null; seconds: number | null };

type Props = {
  secret: string;
  region: 'LATAM' | 'EU';
  /** Equipos regionales: ordenan los 5 banners regionales. Un país solo elige su banner 6. */
  canEditRegional: boolean;
  countries: CountryOption[];
  films: BannerFilmRow[];
  banners: HomeBannerRow[];
  slots: CountrySlotRow[];
  regionSwitch?: React.ReactNode;
};

const MAX = HERO_REGIONAL_MAX;

type FormState = {
  id: string | null;
  imageUrl: string;
  videoUrl: string;
  linkUrl: string;
  title: string;
  subtitle: string;
  year: string;
  publishFrom: string;
  publishTo: string;
  country: string;
};

type Entry = { id: string; seconds: string };
type SlotState = Record<string, Entry | null>;
/** `regional` = los 5 banners de la región; un código de país = su banner 6. */
type Target = 'regional' | string;

const ERRORS: Record<string, string> = {
  image_required: 'Subí una imagen o pegá su URL.',
  invalid_link_url: 'El link no es válido: usá una dirección completa (https://…) o una ruta del sitio (/AR/film/…).',
  invalid_link_protocol: 'El link tiene que empezar con https://.',
  invalid_video_url: 'La URL del vídeo no es válida.',
  invalid_video_protocol: 'La URL del vídeo tiene que empezar con https://.',
  invalid_year: 'El año tiene que estar entre 1800 y 2100.',
  invalid_country: 'Elegí un país de tu región.',
  invalid_seconds: `Los segundos tienen que estar entre ${BANNER_SECONDS_MIN} y ${BANNER_SECONDS_MAX}.`,
  forbidden: 'Tu usuario no tiene permiso para esta acción.',
  forbidden_region: 'Tu usuario no puede editar este banner.',
  unknown_film_id: 'Alguna película ya no está disponible. Recargá la página.',
  unknown_banner_id: 'Algún banner ya no existe. Recargá la página.',
  max_five_banners: `El carrusel regional admite hasta ${MAX} elementos.`,
};

function errorText(code: string | undefined, fallback: string): string {
  return (code && ERRORS[code]) || code || fallback;
}

function reorder<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [removed] = next.splice(from, 1);
  next.splice(to, 0, removed);
  return next;
}

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function bannerName(b: HomeBannerRow) {
  return b.title?.trim() || `Banner ${b.id.slice(0, 6)}`;
}

/** «www.sitio.com» → «https://www.sitio.com»; las rutas del sitio (`/AR/…`) quedan igual. */
function normalizeLink(raw: string): string {
  const v = raw.trim();
  if (!v || v.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(v)) return v;
  return `https://${v}`;
}

/** El carrusel regional solo admite contenido de toda la región; el banner 6 de un país, también el propio. */
function fitsTarget(country: string | null, targetCountry: string | null): boolean {
  return targetCountry ? !country || country === targetCountry : !country;
}

function secondsToString(n: number | null | undefined): string {
  return n == null ? '' : String(n);
}

function secondsPayload(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

function secondsValid(raw: string): boolean {
  if (!raw.trim()) return true;
  const n = Number(raw);
  return Number.isInteger(n) && n >= BANNER_SECONDS_MIN && n <= BANNER_SECONDS_MAX;
}

function SecondsInput({ value, onChange, disabled, label }: { value: string; onChange: (v: string) => void; disabled?: boolean; label: string }) {
  const invalid = !secondsValid(value);
  return (
    <label className="relative inline-flex shrink-0 items-center" title={`Segundos en pantalla (vacío: ${DEFAULT_BANNER_SECONDS} s)`}>
      <Clock className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-adm-subtle" aria-hidden />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 2))}
        inputMode="numeric"
        placeholder={String(DEFAULT_BANNER_SECONDS)}
        disabled={disabled}
        aria-label={label}
        aria-invalid={invalid}
        className={cx(ui.input, 'h-8 w-[4.5rem] pl-7 pr-5 text-[13px] tabular-nums', invalid && 'border-adm-danger')}
      />
      <span className="pointer-events-none absolute right-2 text-[11px] text-adm-subtle">s</span>
    </label>
  );
}

export default function AdminBannerPickerClient({
  secret,
  region,
  canEditRegional,
  countries,
  films,
  banners,
  slots,
  regionSwitch,
}: Props) {
  const router = useRouter();
  const ownCountry = canEditRegional ? null : (countries[0] ?? null);
  const emptyForm = useCallback(
    (): FormState => ({
      id: null,
      imageUrl: '',
      videoUrl: '',
      linkUrl: '',
      title: '',
      subtitle: '',
      year: '',
      publishFrom: '',
      publishTo: '',
      country: ownCountry?.code ?? '',
    }),
    [ownCountry],
  );

  const [localBanners, setLocalBanners] = useState<HomeBannerRow[]>(banners);
  const [form, setForm] = useState<FormState | null>(null);
  const [formNonce, setFormNonce] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const libraryRef = useRef<HTMLDivElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const orderRef = useRef<HTMLDivElement>(null);

  const publishedFilms = useMemo(() => films.filter((f) => f.published), [films]);

  const initialRegional = useMemo<Entry[]>(() => {
    const entries = [
      ...films
        .filter((f) => f.bannerOrder != null && f.published && !f.country)
        .map((f) => ({ id: `film:${f.id}`, order: f.bannerOrder ?? 999, seconds: f.bannerSeconds })),
      ...banners
        .filter((b) => b.bannerOrder != null && b.published && !b.country)
        .map((b) => ({ id: `banner:${b.id}`, order: b.bannerOrder ?? 999, seconds: b.bannerSeconds })),
    ];
    return entries
      .sort((a, b) => a.order - b.order)
      .slice(0, MAX)
      .map((e) => ({ id: e.id, seconds: secondsToString(e.seconds) }));
  }, [films, banners]);

  const initialSlots = useMemo<SlotState>(() => {
    const out: SlotState = {};
    for (const c of countries) {
      const s = slots.find((x) => x.country === c.code);
      const id = s?.filmId ? `film:${s.filmId}` : s?.bannerId ? `banner:${s.bannerId}` : null;
      out[c.code] = id ? { id, seconds: secondsToString(s?.seconds) } : null;
    }
    return out;
  }, [countries, slots]);

  const [regional, setRegional] = useState<Entry[]>(initialRegional);
  const [countrySlots, setCountrySlots] = useState<SlotState>(initialSlots);
  const [saved, setSaved] = useState(() => JSON.stringify({ r: initialRegional, s: initialSlots }));
  const [target, setTarget] = useState<Target>(canEditRegional ? 'regional' : (ownCountry?.code ?? 'regional'));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [library, setLibrary] = useState<'films' | 'banners'>('films');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const qn = normalize(q);
  const dirty = JSON.stringify({ r: regional, s: countrySlots }) !== saved;
  const selectedIds = regional.map((e) => e.id);
  const atMax = regional.length >= MAX;
  const targetCountry = target === 'regional' ? null : target;
  const targetLabel = countries.find((c) => c.code === targetCountry)?.label ?? targetCountry;
  const labelOf = (code: string | null) => countries.find((c) => c.code === code)?.label ?? code ?? '';

  useEffect(() => {
    if (!formNonce) return;
    const el = formRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.querySelector<HTMLElement>('input:not([type=file]):not([disabled])')?.focus({ preventScroll: true });
  }, [formNonce]);

  const openForm = (next: FormState) => {
    setMsg(null);
    setOk(null);
    setForm(next);
    setFormNonce((n) => n + 1);
  };

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    window.requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const describe = useCallback(
    (raw: string) => {
      if (raw.startsWith('film:')) {
        const film = films.find((f) => `film:${f.id}` === raw);
        return film
          ? { kind: 'film' as const, title: film.title, meta: String(film.year), image: film.thumbnailUrl, country: film.country }
          : null;
      }
      const banner = localBanners.find((b) => `banner:${b.id}` === raw);
      return banner
        ? {
            kind: 'banner' as const,
            title: bannerName(banner),
            meta: [banner.videoUrl?.trim() ? 'Vídeo en bucle' : null, banner.linkUrl?.trim() ? 'Con link' : 'Sin link']
              .filter(Boolean)
              .join(' · '),
            image: banner.imageUrl,
            country: banner.country,
          }
        : null;
    },
    [films, localBanners],
  );

  const selectedEntries = useMemo(
    () =>
      regional
        .map((e) => {
          const d = describe(e.id);
          return d ? { ...d, id: e.id, seconds: e.seconds } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [regional, describe],
  );

  const resetFeedback = () => {
    setMsg(null);
    setOk(null);
  };

  const toggleRegional = (id: string) => {
    resetFeedback();
    setRegional((prev) => {
      if (prev.some((e) => e.id === id)) return prev.filter((e) => e.id !== id);
      if (prev.length >= MAX) return prev;
      return [...prev, { id, seconds: '' }];
    });
  };

  const setSlot = (country: string, id: string | null) => {
    resetFeedback();
    setCountrySlots((prev) => {
      const current = prev[country];
      if (id && current?.id === id) return { ...prev, [country]: null };
      return { ...prev, [country]: id ? { id, seconds: current?.seconds ?? '' } : null };
    });
  };

  const pick = (id: string) => {
    if (targetCountry) setSlot(targetCountry, id);
    else toggleRegional(id);
  };

  const move = (index: number, dir: -1 | 1) => {
    setOk(null);
    setRegional((prev) => {
      const next = index + dir;
      if (next < 0 || next >= prev.length) return prev;
      return reorder(prev, index, next);
    });
  };

  const allSecondsValid =
    regional.every((e) => secondsValid(e.seconds)) &&
    Object.values(countrySlots).every((s) => !s || secondsValid(s.seconds));

  const save = useCallback(async () => {
    if (!allSecondsValid) {
      setMsg(ERRORS.invalid_seconds);
      return;
    }
    setSaving(true);
    resetFeedback();
    try {
      const payload: Record<string, unknown> = {
        region,
        countrySlots: Object.entries(countrySlots).map(([country, s]) => ({
          country,
          id: s?.id ?? null,
          seconds: s ? secondsPayload(s.seconds) : null,
        })),
      };
      if (canEditRegional) {
        payload.ids = regional.map((e) => e.id);
        payload.seconds = regional.map((e) => secondsPayload(e.seconds));
      }
      const res = await fetch(`/api/admin/${secret}/films/banner-order`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg(errorText(j.error, 'No se pudo guardar el carrusel.'));
        return;
      }
      setSaved(JSON.stringify({ r: regional, s: countrySlots }));
      setOk('Carrusel guardado. Ya se ve en la portada.');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }, [allSecondsValid, region, countrySlots, canEditRegional, regional, secret, router]);

  const submitForm = useCallback(async () => {
    if (!form) return;
    if (!form.imageUrl.trim()) {
      setMsg(ERRORS.image_required);
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const linkUrl = normalizeLink(form.linkUrl);
      const common = {
        imageUrl: form.imageUrl.trim(),
        videoUrl: form.videoUrl,
        linkUrl,
        title: form.title,
        subtitle: form.subtitle,
        year: form.year,
        ...(canEditRegional ? { country: form.country } : {}),
      };
      const body = form.id
        ? { id: form.id, ...common }
        : {
            ...common,
            region,
            publishFrom: form.publishFrom || null,
            publishTo: form.publishTo || null,
          };
      const res = await fetch(`/api/admin/${secret}/home-banners`, {
        method: form.id ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; item?: HomeBannerRow };
      if (!res.ok || !j.item) {
        setMsg(errorText(j.error, 'No se pudo guardar el banner.'));
        return;
      }
      const item = j.item;
      const key = `banner:${item.id}`;
      setLocalBanners((prev) => (form.id ? prev.map((x) => (x.id === item.id ? item : x)) : [item, ...prev]));
      setLibrary('banners');
      setForm(null);

      if (form.id) {
        if (item.country) setRegional((prev) => prev.filter((e) => e.id !== key));
        setOk('Banner actualizado.');
        return;
      }

      const slotCountry = targetCountry ?? item.country;
      if (slotCountry && (!item.country || item.country === slotCountry)) {
        setCountrySlots((prev) => ({ ...prev, [slotCountry]: { id: key, seconds: prev[slotCountry]?.seconds ?? '' } }));
        const slotLabel = countries.find((c) => c.code === slotCountry)?.label ?? slotCountry;
        setOk(`Banner creado y elegido como banner 6 de ${slotLabel}. Guardá el carrusel para publicarlo.`);
        scrollTo(slotsRef);
      } else if (!item.country && canEditRegional && regional.length < MAX) {
        setRegional((prev) => [...prev, { id: key, seconds: '' }]);
        setOk(`Banner creado y sumado al carrusel en la posición ${regional.length + 1}. Guardá el carrusel para publicarlo.`);
        scrollTo(orderRef);
      } else {
        setOk(
          'Banner creado. El carrusel regional está lleno: quitá uno para sumarlo, o elegilo como banner 6 de un país.',
        );
        scrollTo(libraryRef);
      }
    } finally {
      setSaving(false);
    }
  }, [form, region, secret, canEditRegional, targetCountry, regional.length, countries]);

  const deleteBanner = useCallback(
    async (id: string) => {
      if (!window.confirm('¿Eliminar este banner? No se puede deshacer.')) return;
      setSaving(true);
      setMsg(null);
      try {
        const res = await fetch(`/api/admin/${secret}/home-banners?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setMsg(errorText(j.error, 'No se pudo borrar el banner.'));
          return;
        }
        const key = `banner:${id}`;
        const dropSlots = (s: SlotState) =>
          Object.fromEntries(Object.entries(s).map(([c, e]) => [c, e?.id === key ? null : e])) as SlotState;
        setLocalBanners((prev) => prev.filter((b) => b.id !== id));
        setRegional((prev) => prev.filter((e) => e.id !== key));
        setCountrySlots(dropSlots);
        setSaved((prev) => {
          const parsed = JSON.parse(prev) as { r: Entry[]; s: SlotState };
          return JSON.stringify({ r: parsed.r.filter((e) => e.id !== key), s: dropSlots(parsed.s) });
        });
        if (form?.id === id) setForm(null);
      } finally {
        setSaving(false);
      }
    },
    [secret, form],
  );

  const visibleFilms = useMemo(() => {
    const list = publishedFilms.filter((f) => fitsTarget(f.country, targetCountry));
    return qn ? list.filter((f) => normalize(f.title).includes(qn)) : list;
  }, [publishedFilms, qn, targetCountry]);
  const visibleBanners = useMemo(() => {
    const list = localBanners.filter((b) => b.published && fitsTarget(b.country, targetCountry));
    return qn ? list.filter((b) => normalize(`${b.title} ${b.subtitle} ${b.linkUrl}`).includes(qn)) : list;
  }, [localBanners, qn, targetCountry]);

  const positionOf = (key: string): string | null => {
    if (targetCountry) return countrySlots[targetCountry]?.id === key ? '#6' : null;
    const i = selectedIds.indexOf(key);
    return i >= 0 ? `#${i + 1}` : null;
  };

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  const chooseFor = (code: string) => {
    resetFeedback();
    setTarget(code);
    scrollTo(libraryRef);
  };

  const feedback = (
    <>
      {msg && !form ? <Notice tone="danger" title={msg} /> : null}
      {ok ? <Notice tone="ok" icon={Check} title={ok} /> : null}
      {dirty && !ok ? (
        <Notice
          tone="warn"
          title="Cambiaste el carrusel"
          action={
            <button
              type="button"
              className={cx(ui.btnGhost, ui.btnSm)}
              onClick={() => {
                const parsed = JSON.parse(saved) as { r: Entry[]; s: SlotState };
                setRegional(parsed.r);
                setCountrySlots(parsed.s);
              }}
            >
              Deshacer
            </button>
          }
        >
          Guardá para que se vea en la portada.
        </Notice>
      ) : null}
    </>
  );

  return (
    <div>
      <PageHeader
        title="Banners de portada"
        subtitle={
          canEditRegional
            ? `El carrusel principal de la portada${region === 'EU' ? ' de España' : ' de LATAM'}: hasta ${MAX} banners regionales y un banner 6 propio de cada país. Podés elegir cuántos segundos se ve cada uno.`
            : `Los primeros ${MAX} banners los define el equipo regional. Acá elegís el banner 6, que se ve solo en ${ownCountry?.label ?? 'tu país'}.`
        }
        actions={
          <>
            <button type="button" className={ui.btnSecondary} onClick={() => openForm(emptyForm())}>
              <ImagePlus className="h-4 w-4" />
              Nuevo banner
            </button>
            <button type="button" onClick={() => void save()} disabled={saving || !dirty} className={ui.btnPrimary}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Guardar carrusel
            </button>
          </>
        }
      />

      {regionSwitch ? <div className="mb-5">{regionSwitch}</div> : null}

      <div className="mb-5 space-y-3">{feedback}</div>

      {form ? (
        <div ref={formRef} className="scroll-mt-24">
          <Card
            className="mb-6 ring-2 ring-adm-accent/40"
            title={form.id ? 'Editar banner' : 'Nuevo banner'}
            description="La imagen es obligatoria. Título, subtítulo y año son opcionales: si quedan vacíos no se muestran."
            actions={
              <button type="button" onClick={() => setForm(null)} className={ui.iconBtn} aria-label="Cerrar">
                <X className="h-4 w-4" />
              </button>
            }
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <AdminImageUploadOrUrl
                  key={`banner-img-${form.id ?? 'new'}-${formNonce}`}
                  secret={secret}
                  blobPrefix="banners/img"
                  label="Imagen"
                  idealKind="banner"
                  value={form.imageUrl}
                  onValueChange={(v) => set('imageUrl', v)}
                  setMsg={setMsg}
                  previewAspect="wide"
                  required
                />
                <AdminVideoUrlOrUpload
                  key={`banner-video-${form.id ?? 'new'}-${formNonce}`}
                  secret={secret}
                  blobPrefix="banners/video"
                  label="Vídeo de fondo"
                  hint="Opcional. Se reproduce en bucle, sin sonido, sobre la imagen."
                  value={form.videoUrl}
                  onValueChange={(v) => set('videoUrl', v)}
                  setMsg={setMsg}
                />
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-4">
                  <Field label="Título" optional>
                    <input value={form.title} onChange={(e) => set('title', e.target.value)} className={ui.input} />
                  </Field>
                  <Field label="Año" optional>
                    <input
                      value={form.year}
                      onChange={(e) => set('year', e.target.value.replace(/\D/g, '').slice(0, 4))}
                      inputMode="numeric"
                      placeholder="2026"
                      className={ui.input}
                    />
                  </Field>
                </div>
                <Field label="Subtítulo" optional>
                  <input value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} className={ui.input} />
                </Field>
                <Field
                  label="Link"
                  optional
                  hint="A dónde lleva el clic: una dirección (https://…) o una ruta del sitio (/AR/film/…). Vacío: el banner no es clickeable."
                >
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                    <input
                      value={form.linkUrl}
                      onChange={(e) => set('linkUrl', e.target.value)}
                      onBlur={(e) => set('linkUrl', normalizeLink(e.target.value))}
                      placeholder="https://…"
                      className={cx(ui.input, 'pl-9')}
                    />
                  </div>
                </Field>
                <AdminCountrySelect
                  label="Se puede usar en"
                  value={form.country}
                  onChange={(v) => set('country', v)}
                  options={countries}
                  lockedLabel={ownCountry?.label ?? null}
                  hint={
                    ownCountry
                      ? `Banner propio de ${ownCountry.label}: solo se puede usar como su banner 6.`
                      : form.country
                        ? `Banner propio de ${labelOf(form.country)}: solo se puede usar como su banner 6.`
                        : 'Disponible para el carrusel regional y para el banner 6 de cualquier país.'
                  }
                />
                {!form.id ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Visible desde" optional>
                      <input
                        type="datetime-local"
                        value={form.publishFrom}
                        onChange={(e) => set('publishFrom', e.target.value)}
                        className={ui.input}
                      />
                    </Field>
                    <Field label="Visible hasta" optional>
                      <input
                        type="datetime-local"
                        value={form.publishTo}
                        onChange={(e) => set('publishTo', e.target.value)}
                        className={ui.input}
                      />
                    </Field>
                  </div>
                ) : null}
                {msg ? <Notice tone="danger" title={msg} /> : null}
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    disabled={saving || !form.imageUrl.trim()}
                    onClick={() => void submitForm()}
                    className={ui.btnPrimary}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {form.id ? 'Guardar banner' : 'Crear banner'}
                  </button>
                  <button type="button" disabled={saving} onClick={() => setForm(null)} className={ui.btnGhost}>
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-6">
          {canEditRegional ? (
            <div ref={orderRef} className="scroll-mt-24">
              <Card
                title="Orden del carrusel"
                description={`Arrastrá para reordenar, o usá las flechas. Los segundos son cuánto queda cada banner en pantalla (vacío: ${DEFAULT_BANNER_SECONDS} s).`}
                actions={
                  <>
                    <Badge tone={atMax ? 'accent' : 'neutral'}>
                      {regional.length}/{MAX}
                    </Badge>
                    {target !== 'regional' ? (
                      <button type="button" onClick={() => setTarget('regional')} className={cx(ui.btnGhost, ui.btnSm)}>
                        Elegir para el carrusel
                      </button>
                    ) : null}
                    {regional.length ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOk(null);
                          setRegional([]);
                        }}
                        disabled={saving}
                        className={cx(ui.btnGhost, ui.btnSm)}
                      >
                        Vaciar
                      </button>
                    ) : null}
                  </>
                }
              >
                <ol className="space-y-2.5">
                  {Array.from({ length: MAX }, (_, index) => {
                    const entry = selectedEntries[index];
                    if (!entry) {
                      return (
                        <li
                          key={`empty-${index}`}
                          className="flex h-[88px] items-center gap-4 rounded-[14px] border border-dashed border-adm-line-strong px-4 text-[13px] text-adm-subtle"
                        >
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-adm-line-strong text-xs font-bold">
                            {index + 1}
                          </span>
                          Espacio libre · elegí algo de la biblioteca
                        </li>
                      );
                    }
                    return (
                      <li
                        key={entry.id}
                        draggable
                        onDragStart={(e) => {
                          setDragIndex(index);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragEnd={() => setDragIndex(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragIndex === null || dragIndex === index) return;
                          setOk(null);
                          setRegional((prev) => reorder(prev, dragIndex, index));
                          setDragIndex(null);
                        }}
                        className={cx(
                          'group flex h-[88px] items-center gap-3 rounded-[14px] border bg-adm-raised/50 pl-2 pr-3 transition-colors',
                          dragIndex === index ? 'border-adm-accent opacity-60' : 'border-adm-line hover:border-adm-line-strong',
                        )}
                      >
                        <GripVertical className="h-5 w-5 shrink-0 cursor-grab text-adm-subtle active:cursor-grabbing" aria-hidden />
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-adm-accent text-sm font-extrabold text-white">
                          {index + 1}
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={entry.image}
                          alt=""
                          className={cx(
                            'shrink-0 rounded-[8px] border border-adm-line object-cover',
                            entry.kind === 'film' ? 'h-[68px] w-[46px]' : 'h-[68px] w-[120px]',
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-bold text-adm-fg">{entry.title}</p>
                          <p className="mt-0.5 flex items-center gap-2 text-xs text-adm-muted">
                            <Badge>{entry.kind === 'film' ? 'Película' : 'Banner propio'}</Badge>
                            <span className="truncate">{entry.meta}</span>
                          </p>
                        </div>
                        <SecondsInput
                          value={entry.seconds}
                          disabled={saving}
                          label={`Segundos en pantalla de ${entry.title}`}
                          onChange={(v) => {
                            setOk(null);
                            setRegional((prev) => prev.map((e) => (e.id === entry.id ? { ...e, seconds: v } : e)));
                          }}
                        />
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            aria-label="Subir"
                            disabled={index === 0 || saving}
                            onClick={() => move(index, -1)}
                            className={ui.iconBtn}
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Bajar"
                            disabled={index >= selectedEntries.length - 1 || saving}
                            onClick={() => move(index, 1)}
                            className={ui.iconBtn}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRegional(entry.id)}
                            className={cx(ui.iconBtn, 'hover:border-adm-danger/40 hover:text-adm-danger')}
                            aria-label={`Quitar ${entry.title} del carrusel`}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            </div>
          ) : null}

          <div ref={slotsRef} className="scroll-mt-24">
            <Card
              title={canEditRegional ? 'Banner 6 · por país' : `Banner 6 · ${ownCountry?.label ?? ''}`}
              icon={MapPin}
              description="Va después de los banners regionales y se ve solo en ese país. Puede ser una película o un banner propio."
            >
              {countries.length === 0 ? (
                <p className="text-[13px] text-adm-muted">No hay países en esta región.</p>
              ) : (
                <ul className="space-y-2">
                  {countries.map((c) => {
                    const slot = countrySlots[c.code];
                    const d = slot ? describe(slot.id) : null;
                    const active = target === c.code;
                    return (
                      <li
                        key={c.code}
                        className={cx(
                          'flex flex-wrap items-center gap-3 rounded-[14px] border px-3 py-2.5 transition-colors sm:flex-nowrap',
                          active ? 'border-adm-accent bg-adm-accent/8' : 'border-adm-line bg-adm-raised/50',
                        )}
                      >
                        <span className="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-[8px] bg-adm-card text-xs font-extrabold text-adm-fg ring-1 ring-adm-line">
                          {c.code}
                        </span>
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          {d ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={d.image}
                              alt=""
                              className={cx(
                                'shrink-0 rounded-[6px] border border-adm-line object-cover',
                                d.kind === 'film' ? 'h-12 w-8' : 'h-12 w-20',
                              )}
                            />
                          ) : null}
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-adm-fg">{c.label}</p>
                            <p className="truncate text-xs text-adm-muted">
                              {d ? `${d.kind === 'film' ? 'Película' : 'Banner'} · ${d.title}` : 'Sin banner 6'}
                            </p>
                          </div>
                        </div>
                        {slot ? (
                          <SecondsInput
                            value={slot.seconds}
                            disabled={saving}
                            label={`Segundos en pantalla del banner 6 de ${c.label}`}
                            onChange={(v) => {
                              setOk(null);
                              setCountrySlots((prev) => ({ ...prev, [c.code]: prev[c.code] ? { ...prev[c.code]!, seconds: v } : null }));
                            }}
                          />
                        ) : null}
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => chooseFor(c.code)}
                            className={cx(active ? ui.btnPrimary : ui.btnSecondary, ui.btnSm)}
                          >
                            {active ? 'Eligiendo…' : slot ? 'Cambiar' : 'Elegir'}
                          </button>
                          {slot ? (
                            <button
                              type="button"
                              onClick={() => setSlot(c.code, null)}
                              className={cx(ui.iconBtn, 'h-8 w-8 hover:border-adm-danger/40 hover:text-adm-danger')}
                              aria-label={`Quitar el banner 6 de ${c.label}`}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>
        </div>

        <div ref={libraryRef} className="scroll-mt-24">
          <Card
            title="Biblioteca"
            description={
              targetCountry
                ? `Tocá + para elegir el banner 6 de ${targetLabel}.`
                : atMax
                  ? 'El carrusel está lleno: quitá uno para sumar otro.'
                  : 'Tocá + para sumar al carrusel.'
            }
            bodyClassName="p-0"
          >
            <div className="space-y-3 border-b border-adm-line px-5 pb-4 pt-4">
              {targetCountry && canEditRegional ? (
                <div className="flex items-center justify-between gap-2 rounded-[10px] border border-adm-accent/40 bg-adm-accent/10 px-3 py-2 text-[13px] text-adm-fg">
                  <span className="min-w-0 truncate">
                    Eligiendo el banner 6 de <strong>{targetLabel}</strong>
                  </span>
                  <button type="button" onClick={() => setTarget('regional')} className={cx(ui.btnGhost, ui.btnSm)}>
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Carrusel
                  </button>
                </div>
              ) : null}
              <Segmented
                label="Tipo"
                value={library}
                onChange={setLibrary}
                options={[
                  { value: 'films', label: 'Películas', count: visibleFilms.length },
                  { value: 'banners', label: 'Banners propios', count: visibleBanners.length },
                ]}
              />
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={library === 'films' ? 'Buscar película…' : 'Buscar banner…'}
                  className={cx(ui.input, 'pl-9')}
                />
              </div>
            </div>
            <ul className="max-h-[560px] overflow-y-auto p-2">
              {library === 'films' ? (
                visibleFilms.length === 0 ? (
                  <li className="p-3">
                    <EmptyState title="Sin películas" description="No hay películas publicadas que coincidan." />
                  </li>
                ) : (
                  visibleFilms.map((f) => {
                    const key = `film:${f.id}`;
                    const pos = positionOf(key);
                    const disabled = !targetCountry && !pos && atMax;
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          disabled={disabled || saving}
                          onClick={() => pick(key)}
                          className={cx(
                            'flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-adm-raised',
                            disabled && 'opacity-40',
                          )}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={f.thumbnailUrl} alt="" loading="lazy" className="h-12 w-8 shrink-0 rounded-[6px] object-cover" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold text-adm-fg">{f.title}</span>
                            <span className="text-xs text-adm-muted">
                              {f.year}
                              {f.country ? ` · Solo ${labelOf(f.country)}` : ''}
                            </span>
                          </span>
                          {pos ? (
                            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-adm-accent px-2 text-xs font-bold text-white">
                              {pos}
                            </span>
                          ) : (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-adm-line-strong text-adm-muted">
                              <Plus className="h-4 w-4" />
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })
                )
              ) : visibleBanners.length === 0 ? (
                <li className="p-3">
                  <EmptyState
                    icon={ImagePlus}
                    title="Sin banners propios"
                    description="Creá un banner con imagen o vídeo propio para promociones."
                    action={
                      <button type="button" className={ui.btnSecondary} onClick={() => openForm(emptyForm())}>
                        Nuevo banner
                      </button>
                    }
                  />
                </li>
              ) : (
                visibleBanners.map((b) => {
                  const key = `banner:${b.id}`;
                  const pos = positionOf(key);
                  const disabled = !targetCountry && !pos && atMax;
                  const editable = canEditRegional || (!!b.country && b.country === ownCountry?.code);
                  return (
                    <li key={b.id} className="flex items-center gap-2 rounded-[10px] px-2 py-2 hover:bg-adm-raised">
                      <button
                        type="button"
                        disabled={disabled || saving}
                        onClick={() => pick(key)}
                        className={cx('flex min-w-0 flex-1 items-center gap-3 text-left', disabled && 'opacity-40')}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={b.imageUrl} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-[6px] object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-adm-fg">{bannerName(b)}</span>
                          <span className="flex items-center gap-1 text-xs text-adm-muted">
                            {b.videoUrl?.trim() ? <Video className="h-3 w-3" /> : null}
                            {b.linkUrl?.trim() ? 'Con link' : 'Sin link'}
                            {b.country ? ` · Solo ${labelOf(b.country)}` : ''}
                          </span>
                        </span>
                        {pos ? (
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-adm-accent px-2 text-xs font-bold text-white">
                            {pos}
                          </span>
                        ) : (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-adm-line-strong text-adm-muted">
                            <Plus className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                      {editable ? (
                        <>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              openForm({
                                id: b.id,
                                imageUrl: b.imageUrl ?? '',
                                videoUrl: b.videoUrl ?? '',
                                linkUrl: b.linkUrl ?? '',
                                title: b.title ?? '',
                                subtitle: b.subtitle ?? '',
                                year: b.year == null ? '' : String(b.year),
                                publishFrom: '',
                                publishTo: '',
                                country: b.country ?? '',
                              })
                            }
                            className={cx(ui.iconBtn, 'h-8 w-8')}
                            aria-label={`Editar ${bannerName(b)}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void deleteBanner(b.id)}
                            className={cx(ui.iconBtn, 'h-8 w-8 hover:border-adm-danger/40 hover:text-adm-danger')}
                            aria-label={`Eliminar ${bannerName(b)}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : null}
                    </li>
                  );
                })
              )}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
