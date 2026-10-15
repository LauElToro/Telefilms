'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  ImagePlus,
  Link2,
  Loader2,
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
import { Badge, Card, EmptyState, Field, Notice, PageHeader, Segmented, cx, ui } from '@/components/admin/ui';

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
  regionSwitch?: React.ReactNode;
};

const MAX = 5;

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
};

const EMPTY_FORM: FormState = {
  id: null,
  imageUrl: '',
  videoUrl: '',
  linkUrl: '',
  title: '',
  subtitle: '',
  year: '',
  publishFrom: '',
  publishTo: '',
};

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

export default function AdminBannerPickerClient({ secret, region, films, banners, regionSwitch }: Props) {
  const router = useRouter();
  const [localBanners, setLocalBanners] = useState<HomeBannerRow[]>(banners);
  const [form, setForm] = useState<FormState | null>(null);

  const publishedFilms = useMemo(
    () => films.filter((f) => f.published).sort((a, b) => a.title.localeCompare(b.title, 'es')),
    [films],
  );

  const initialIds = useMemo(() => {
    const entries = [
      ...films
        .filter((f) => f.bannerOrder != null && f.published)
        .map((f) => ({ id: `film:${f.id}`, order: f.bannerOrder ?? 999 })),
      ...banners
        .filter((b) => b.bannerOrder != null && b.published)
        .map((b) => ({ id: `banner:${b.id}`, order: b.bannerOrder ?? 999 })),
    ];
    return entries.sort((a, b) => a.order - b.order).map((e) => e.id);
  }, [films, banners]);

  const [savedIds, setSavedIds] = useState<string[]>(initialIds);
  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [library, setLibrary] = useState<'films' | 'banners'>('films');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const qn = normalize(q);
  const dirty = selectedIds.join(',') !== savedIds.join(',');

  const selectedEntries = useMemo(
    () =>
      selectedIds
        .map((raw) => {
          if (raw.startsWith('film:')) {
            const film = films.find((f) => `film:${f.id}` === raw);
            return film
              ? { id: raw, kind: 'film' as const, title: film.title, meta: String(film.year), image: film.thumbnailUrl }
              : null;
          }
          const banner = localBanners.find((b) => `banner:${b.id}` === raw);
          return banner
            ? {
                id: raw,
                kind: 'banner' as const,
                title: bannerName(banner),
                meta: [banner.videoUrl?.trim() ? 'Vídeo en bucle' : null, banner.linkUrl?.trim() ? 'Con link' : 'Sin link']
                  .filter(Boolean)
                  .join(' · '),
                image: banner.imageUrl,
              }
            : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [selectedIds, films, localBanners],
  );

  const atMax = selectedIds.length >= MAX;

  const toggle = (id: string) => {
    setMsg(null);
    setOk(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX) return prev;
      return [...prev, id];
    });
  };

  const move = (index: number, dir: -1 | 1) => {
    setOk(null);
    setSelectedIds((prev) => {
      const next = index + dir;
      if (next < 0 || next >= prev.length) return prev;
      return reorder(prev, index, next);
    });
  };

  const save = useCallback(async () => {
    setSaving(true);
    setMsg(null);
    setOk(null);
    try {
      const res = await fetch(`/api/admin/${secret}/films/banner-order`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, region }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg(j.error ?? 'No se pudo guardar el carrusel.');
        return;
      }
      setSavedIds(selectedIds);
      setOk('Carrusel guardado. Ya se ve en la portada.');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }, [secret, selectedIds, region, router]);

  const submitForm = useCallback(async () => {
    if (!form) return;
    setSaving(true);
    setMsg(null);
    try {
      const body = form.id
        ? {
            id: form.id,
            imageUrl: form.imageUrl,
            videoUrl: form.videoUrl,
            title: form.title,
            subtitle: form.subtitle,
            year: form.year,
            linkUrl: form.linkUrl,
          }
        : {
            region,
            imageUrl: form.imageUrl,
            videoUrl: form.videoUrl,
            linkUrl: form.linkUrl,
            title: form.title,
            subtitle: form.subtitle,
            year: form.year,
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
        setMsg(j.error ?? 'No se pudo guardar el banner.');
        return;
      }
      const item = j.item;
      setLocalBanners((prev) => (form.id ? prev.map((x) => (x.id === item.id ? item : x)) : [item, ...prev]));
      setLibrary('banners');
      setForm(null);
    } finally {
      setSaving(false);
    }
  }, [form, region, secret]);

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
          setMsg(j.error ?? 'No se pudo borrar el banner.');
          return;
        }
        setLocalBanners((prev) => prev.filter((b) => b.id !== id));
        setSelectedIds((prev) => prev.filter((x) => x !== `banner:${id}`));
        setSavedIds((prev) => prev.filter((x) => x !== `banner:${id}`));
        if (form?.id === id) setForm(null);
      } finally {
        setSaving(false);
      }
    },
    [secret, form],
  );

  const visibleFilms = useMemo(
    () => (qn ? publishedFilms.filter((f) => normalize(f.title).includes(qn)) : publishedFilms),
    [publishedFilms, qn],
  );
  const visibleBanners = useMemo(() => {
    const list = localBanners.filter((b) => b.published);
    return qn ? list.filter((b) => normalize(`${b.title} ${b.subtitle} ${b.linkUrl}`).includes(qn)) : list;
  }, [localBanners, qn]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <div>
      <PageHeader
        title="Banners de portada"
        subtitle={`El carrusel principal de la portada${region === 'EU' ? ' de España' : ' de LATAM'}. Hasta ${MAX} elementos; el 1 se muestra primero.`}
        actions={
          <>
            <button
              type="button"
              className={ui.btnSecondary}
              onClick={() => {
                setMsg(null);
                setForm({ ...EMPTY_FORM });
              }}
            >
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

      <div className="mb-5 space-y-3">
        {msg ? <Notice tone="danger" title={msg} /> : null}
        {ok ? <Notice tone="ok" icon={Check} title={ok} /> : null}
        {dirty && !ok ? (
          <Notice
            tone="warn"
            title="Cambiaste el orden del carrusel"
            action={
              <button type="button" className={cx(ui.btnGhost, ui.btnSm)} onClick={() => setSelectedIds(savedIds)}>
                Deshacer
              </button>
            }
          >
            Guardá para que se vea en la portada.
          </Notice>
        ) : null}
      </div>

      {form ? (
        <Card
          className="mb-6"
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
                key={`banner-img-${form.id ?? 'new'}`}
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
                key={`banner-video-${form.id ?? 'new'}`}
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
              <Field label="Link" optional hint="A dónde lleva el clic. Vacío: el banner no es clickeable.">
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                  <input
                    value={form.linkUrl}
                    onChange={(e) => set('linkUrl', e.target.value)}
                    placeholder="https://…"
                    className={cx(ui.input, 'pl-9')}
                  />
                </div>
              </Field>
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
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Card
          title="Orden del carrusel"
          description="Arrastrá para reordenar, o usá las flechas."
          actions={
            <>
              <Badge tone={atMax ? 'accent' : 'neutral'}>
                {selectedIds.length}/{MAX}
              </Badge>
              {selectedIds.length ? (
                <button
                  type="button"
                  onClick={() => {
                    setOk(null);
                    setSelectedIds([]);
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
                    setSelectedIds((prev) => reorder(prev, dragIndex, index));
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
                      onClick={() => toggle(entry.id)}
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

        <Card title="Biblioteca" description={atMax ? 'El carrusel está lleno: quitá uno para sumar otro.' : 'Tocá + para sumar al carrusel.'} bodyClassName="p-0">
          <div className="space-y-3 border-b border-adm-line px-5 pb-4 pt-4">
            <Segmented
              label="Tipo"
              value={library}
              onChange={setLibrary}
              options={[
                { value: 'films', label: 'Películas', count: publishedFilms.length },
                { value: 'banners', label: 'Banners propios', count: localBanners.filter((b) => b.published).length },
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
                  const pos = selectedIds.indexOf(key);
                  const disabled = pos < 0 && atMax;
                  return (
                    <li key={f.id}>
                      <button
                        type="button"
                        disabled={disabled || saving}
                        onClick={() => toggle(key)}
                        className={cx(
                          'flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-adm-raised',
                          disabled && 'opacity-40',
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f.thumbnailUrl} alt="" loading="lazy" className="h-12 w-8 shrink-0 rounded-[6px] object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-adm-fg">{f.title}</span>
                          <span className="text-xs text-adm-muted">{f.year}</span>
                        </span>
                        {pos >= 0 ? (
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-adm-accent px-2 text-xs font-bold text-white">
                            #{pos + 1}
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
                    <button type="button" className={ui.btnSecondary} onClick={() => setForm({ ...EMPTY_FORM })}>
                      Nuevo banner
                    </button>
                  }
                />
              </li>
            ) : (
              visibleBanners.map((b) => {
                const key = `banner:${b.id}`;
                const pos = selectedIds.indexOf(key);
                const disabled = pos < 0 && atMax;
                return (
                  <li key={b.id} className="flex items-center gap-2 rounded-[10px] px-2 py-2 hover:bg-adm-raised">
                    <button
                      type="button"
                      disabled={disabled || saving}
                      onClick={() => toggle(key)}
                      className={cx('flex min-w-0 flex-1 items-center gap-3 text-left', disabled && 'opacity-40')}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.imageUrl} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-[6px] object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-adm-fg">{bannerName(b)}</span>
                        <span className="flex items-center gap-1 text-xs text-adm-muted">
                          {b.videoUrl?.trim() ? <Video className="h-3 w-3" /> : null}
                          {b.linkUrl?.trim() ? 'Con link' : 'Sin link'}
                        </span>
                      </span>
                      {pos >= 0 ? (
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-adm-accent px-2 text-xs font-bold text-white">
                          #{pos + 1}
                        </span>
                      ) : (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-adm-line-strong text-adm-muted">
                          <Plus className="h-4 w-4" />
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        setForm({
                          id: b.id,
                          imageUrl: b.imageUrl ?? '',
                          videoUrl: b.videoUrl ?? '',
                          linkUrl: b.linkUrl ?? '',
                          title: b.title ?? '',
                          subtitle: b.subtitle ?? '',
                          year: b.year == null ? '' : String(b.year),
                          publishFrom: '',
                          publishTo: '',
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
                  </li>
                );
              })
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
