'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Loader2, Pencil, Save, Search, SearchX, Trash2, UserRound, UserRoundPlus, X } from 'lucide-react';
import AdminImageUploadOrUrl from '@/components/admin/AdminImageUploadOrUrl';
import AdminPager, { ADMIN_PAGE_SIZE } from '@/components/admin/AdminPager';
import { Badge, Card, EmptyState, Field, Notice, PageHeader, Segmented, cx, ui } from '@/components/admin/ui';

type ActorRow = { id: string; name: string; photoUrl: string; films: number; updatedAt: string };

type FormState = { id: string | null; name: string; photoUrl: string };

type PhotoFilter = 'all' | 'with' | 'without';
type SortKey = 'updated' | 'name' | 'films';

const ERRORS: Record<string, string> = {
  name_required: 'Escribí el nombre del actor.',
  name_taken: 'Ya existe un actor con ese nombre.',
  invalid_photo_url: 'La URL de la foto no es válida.',
  actor_in_use: 'Este actor está en el reparto de alguna película: quitalo de las fichas antes de borrarlo.',
  forbidden: 'Tu usuario no tiene permiso para esta acción.',
};

function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function Avatar({ src, name, size = 44 }: { src: string; name: string; size?: number }) {
  return src.trim() ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full border border-adm-line bg-adm-raised object-cover"
    />
  ) : (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-adm-line-strong text-xs font-bold text-adm-subtle"
      aria-hidden
    >
      {name.trim().charAt(0).toUpperCase() || <UserRound className="h-4 w-4" />}
    </span>
  );
}

export default function AdminActorsClient({ secret, actors }: { secret: string; actors: ActorRow[] }) {
  const [rows, setRows] = useState<ActorRow[]>(actors);
  const [form, setForm] = useState<FormState | null>(null);
  const [formNonce, setFormNonce] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [photoF, setPhotoF] = useState<PhotoFilter>('all');
  const [sort, setSort] = useState<SortKey>('updated');
  const qn = normalize(q);

  useEffect(() => {
    if (!formNonce) return;
    const el = formRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.querySelector<HTMLInputElement>('input[data-autofocus]')?.focus({ preventScroll: true });
  }, [formNonce]);

  const openForm = (next: FormState) => {
    setMsg(null);
    setOk(null);
    setForm(next);
    setFormNonce((n) => n + 1);
  };

  const counts = useMemo(
    () => ({
      all: rows.length,
      with: rows.filter((a) => a.photoUrl.trim()).length,
      without: rows.filter((a) => !a.photoUrl.trim()).length,
    }),
    [rows],
  );

  const visible = useMemo(() => {
    const list = rows.filter((a) => {
      if (photoF === 'with' && !a.photoUrl.trim()) return false;
      if (photoF === 'without' && a.photoUrl.trim()) return false;
      return !qn || normalize(a.name).includes(qn);
    });
    return list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });
      if (sort === 'films') return b.films - a.films || a.name.localeCompare(b.name, 'es');
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [rows, qn, photoF, sort]);

  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [qn, photoF, sort]);
  const pageRows = visible.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE);

  const submit = useCallback(async () => {
    if (!form) return;
    if (!form.name.trim()) {
      setMsg(ERRORS.name_required);
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/${secret}/actors`, {
        method: form.id ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form.id ? form : { name: form.name, photoUrl: form.photoUrl }),
      });
      const j = (await res.json().catch(() => ({}))) as {
        error?: string;
        created?: boolean;
        item?: { id: string; name: string; photoUrl: string; films?: number; updatedAt?: string };
      };
      if (!res.ok || !j.item) {
        setMsg((j.error && ERRORS[j.error]) || j.error || 'No se pudo guardar el actor.');
        return;
      }
      if (!form.id && j.created === false) {
        setMsg(`«${j.item.name}» ya existe. Buscalo en la lista para editar su foto.`);
        return;
      }
      const item = j.item;
      const row: ActorRow = {
        id: item.id,
        name: item.name,
        photoUrl: item.photoUrl,
        films: item.films ?? rows.find((r) => r.id === item.id)?.films ?? 0,
        updatedAt: item.updatedAt ? String(item.updatedAt) : new Date().toISOString(),
      };
      setRows((prev) => (form.id ? prev.map((r) => (r.id === row.id ? row : r)) : [row, ...prev]));
      setForm(null);
      setOk(form.id ? `«${row.name}» actualizado.` : `«${row.name}» creado.`);
    } finally {
      setSaving(false);
    }
  }, [form, secret, rows]);

  const remove = useCallback(
    async (actor: ActorRow) => {
      if (!window.confirm(`¿Eliminar a «${actor.name}»? No se puede deshacer.`)) return;
      setSaving(true);
      setMsg(null);
      setOk(null);
      try {
        const res = await fetch(`/api/admin/${secret}/actors?id=${encodeURIComponent(actor.id)}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setMsg((j.error && ERRORS[j.error]) || 'No se pudo eliminar el actor.');
          return;
        }
        setRows((prev) => prev.filter((r) => r.id !== actor.id));
        if (form?.id === actor.id) setForm(null);
      } finally {
        setSaving(false);
      }
    },
    [secret, form],
  );

  return (
    <div>
      <PageHeader
        title="Actores"
        subtitle="Nombre y foto de cada actor. En la ficha de la película solo aparecen los actores que tienen foto."
        actions={
          <button type="button" className={ui.btnPrimary} onClick={() => openForm({ id: null, name: '', photoUrl: '' })}>
            <UserRoundPlus className="h-4 w-4" />
            Nuevo actor
          </button>
        }
      />

      <div className="mb-5 space-y-3">
        {msg && !form ? <Notice tone="danger" title={msg} /> : null}
        {ok ? <Notice tone="ok" icon={Check} title={ok} /> : null}
      </div>

      {form ? (
        <div ref={formRef} className="scroll-mt-24">
          <Card
            className="mb-6 ring-2 ring-adm-accent/40"
            title={form.id ? 'Editar actor' : 'Nuevo actor'}
            description={
              form.id
                ? 'Si cambiás el nombre, se actualiza en el reparto de todas sus películas.'
                : 'Después lo podés sumar al reparto desde la ficha de cada película.'
            }
            actions={
              <button type="button" onClick={() => setForm(null)} className={ui.iconBtn} aria-label="Cerrar">
                <X className="h-4 w-4" />
              </button>
            }
          >
            <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
              <AdminImageUploadOrUrl
                key={`actor-photo-${form.id ?? 'new'}-${formNonce}`}
                secret={secret}
                blobPrefix="actors/img"
                label="Foto"
                idealKind="actor"
                value={form.photoUrl}
                onValueChange={(v) => setForm((f) => (f ? { ...f, photoUrl: v } : f))}
                setMsg={setMsg}
                previewAspect="poster"
              />
              <div className="space-y-4">
                <Field label="Nombre" required>
                  <input
                    data-autofocus
                    value={form.name}
                    onChange={(e) => setForm((f) => (f ? { ...f, name: e.target.value } : f))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void submit();
                      }
                    }}
                    className={ui.input}
                    placeholder="Ej. Ana de Armas"
                  />
                </Field>
                {!form.photoUrl.trim() ? (
                  <p className="text-xs text-adm-warn">Sin foto: este actor no se muestra en la línea de reparto del sitio.</p>
                ) : null}
                {msg ? <Notice tone="danger" title={msg} /> : null}
                <div className="flex flex-wrap gap-2 pt-2">
                  <button type="button" disabled={saving || !form.name.trim()} onClick={() => void submit()} className={ui.btnPrimary}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {form.id ? 'Guardar actor' : 'Crear actor'}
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

      <div className="space-y-4">
        <div className="flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            label="Foto"
            value={photoF}
            onChange={setPhotoF}
            options={[
              { value: 'all', label: 'Todos', count: counts.all },
              { value: 'with', label: 'Con foto', count: counts.with },
              { value: 'without', label: 'Sin foto', count: counts.without },
            ]}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={ui.selectInline} aria-label="Ordenar">
            <option value="updated">Editados recientemente</option>
            <option value="name">Nombre A–Z</option>
            <option value="films">Más películas</option>
          </select>
        </div>

        <div className={cx(ui.card, 'overflow-hidden')}>
          <div className="border-b border-adm-line p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar actor…"
                className={cx(ui.input, 'pl-9')}
                aria-label="Buscar actores"
              />
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon={UserRound}
              title="Todavía no hay actores"
              description="Se crean al cargar el reparto de una película, o desde «Nuevo actor»."
              className="m-4"
            />
          ) : visible.length === 0 ? (
            <EmptyState icon={SearchX} title="Sin resultados" description="Probá con otra búsqueda o cambiá el filtro." className="m-4" />
          ) : (
            <ul className="divide-y divide-adm-line">
              {pageRows.map((a) => {
                const edit = () => openForm({ id: a.id, name: a.name, photoUrl: a.photoUrl });
                return (
                  <li key={a.id} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-adm-raised/50">
                    <button type="button" onClick={edit} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <Avatar src={a.photoUrl} name={a.name} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-bold text-adm-fg">{a.name}</span>
                        <span className="mt-0.5 block text-xs text-adm-muted">
                          {a.films} {a.films === 1 ? 'película' : 'películas'}
                        </span>
                      </span>
                    </button>
                    <span className="hidden sm:block">
                      {a.photoUrl.trim() ? (
                        <Badge tone="ok" dot>
                          Con foto
                        </Badge>
                      ) : (
                        <Badge tone="warn" dot>
                          Sin foto · no se muestra
                        </Badge>
                      )}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <button type="button" onClick={edit} className={ui.iconBtn} aria-label={`Editar ${a.name}`} title="Editar">
                        <Pencil className="h-4 w-4" />
                      </button>
                      {a.films === 0 ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void remove(a)}
                          className={cx(ui.iconBtn, 'hover:border-adm-danger/40 hover:text-adm-danger')}
                          aria-label={`Eliminar ${a.name}`}
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <AdminPager page={page} total={visible.length} onPage={setPage} />
      </div>
    </div>
  );
}
