'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, KeyRound, Loader2, Lock, Plus, ShieldCheck, UserPlus, X } from 'lucide-react';
import { Badge, Card, EmptyState, Field, Notice, PageHeader, cx, ui } from '@/components/admin/ui';
import { COUNTRY_LABELS, type CountryCode } from '@/lib/countries';

type Scope = 'SUPERADMIN' | 'REGIONAL' | 'EU' | 'COUNTRY';

type UserRow = {
  id: string;
  username: string;
  scope: Scope;
  country: string | null;
  modulesJson: string;
  fieldPermissionsJson: string;
};

type Me = { id: string; scope: Scope; country: string | null };

const MODULE_LABELS: Record<string, { label: string; desc: string }> = {
  films: { label: 'Películas', desc: 'Fichas del catálogo' },
  home: { label: 'Banners de portada', desc: 'Carrusel principal' },
  press: { label: 'Noticias', desc: 'Notas de prensa' },
  site: { label: 'Sitio web', desc: 'Contacto, redes y legales' },
  newsletter: { label: 'Newsletter', desc: 'Contactos y exportación' },
  users: { label: 'Usuarios', desc: 'Cuentas y permisos' },
};

const FIELD_LABELS: Record<string, string> = {
  title: 'Título',
  subtitle: 'Subtítulo',
  image: 'Póster',
  backdrop: 'Fondo',
  description: 'Sinopsis',
  cast: 'Reparto',
  director: 'Director',
  duration: 'Duración',
  genres: 'Géneros',
  trailer: 'Tráiler',
  gallery: 'Galería',
  visibility: 'Visibilidad',
};

const SCOPE_LABEL: Record<Scope, string> = {
  SUPERADMIN: 'Superadmin',
  REGIONAL: 'Regional LATAM',
  EU: 'Europa',
  COUNTRY: 'País',
};

function parse(raw: string): string[] {
  try {
    const v = JSON.parse(raw || '[]');
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

function countryName(c: string | null) {
  return c ? (COUNTRY_LABELS[c as CountryCode] ?? c) : '';
}

function ChipToggle({
  on,
  onClick,
  children,
  disabled,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-50',
        on
          ? 'border-adm-accent/60 bg-adm-accent/15 text-adm-accent-fg'
          : 'border-adm-line-strong text-adm-muted hover:border-adm-accent/40 hover:text-adm-fg',
      )}
    >
      {on ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
}

function UserCard({
  user,
  modules,
  fieldPermissions,
  isMe,
  onPatch,
}: {
  user: UserRow;
  modules: string[];
  fieldPermissions: string[];
  isMe: boolean;
  onPatch: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [mods, setMods] = useState(() => parse(user.modulesJson));
  const [fields, setFields] = useState(() => parse(user.fieldPermissionsJson));
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    setMods(parse(user.modulesJson));
    setFields(parse(user.fieldPermissionsJson));
  }, [user.modulesJson, user.fieldPermissionsJson]);

  const isSuper = user.scope === 'SUPERADMIN';

  async function patch(body: Record<string, unknown>, ok: string) {
    setBusy(true);
    setSaved(null);
    const res = await onPatch(user.id, body);
    setBusy(false);
    if (res) {
      setSaved(ok);
      window.setTimeout(() => setSaved(null), 2200);
    }
    return res;
  }

  const toggleIn = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <li className={cx(ui.card, 'overflow-hidden')}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-adm-raised/40"
        aria-expanded={open}
      >
        <span
          className={cx(
            'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] text-xs font-extrabold uppercase',
            isSuper ? 'bg-adm-accent text-white' : 'bg-adm-raised text-adm-fg ring-1 ring-adm-line',
          )}
        >
          {user.country ?? user.username.slice(0, 2)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[14px] font-bold text-adm-fg">{user.username}</span>
            {isMe ? <Badge tone="accent">Vos</Badge> : null}
          </span>
          <span className="block truncate text-xs text-adm-muted">
            {SCOPE_LABEL[user.scope]}
            {user.country ? ` · ${countryName(user.country)}` : ''}
            {isSuper ? ' · acceso total' : ` · ${mods.length} ${mods.length === 1 ? 'sección' : 'secciones'}`}
          </span>
        </span>
        {saved ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-adm-ok">
            <Check className="h-3.5 w-3.5" /> {saved}
          </span>
        ) : busy ? (
          <Loader2 className="h-4 w-4 animate-spin text-adm-muted" />
        ) : null}
        <ChevronDown className={cx('h-4 w-4 shrink-0 text-adm-subtle transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div className="space-y-5 border-t border-adm-line px-4 py-4">
          {isSuper ? (
            <p className="flex items-center gap-2 text-[13px] text-adm-muted">
              <ShieldCheck className="h-4 w-4 text-adm-accent-fg" /> El superadmin ve y edita todo; no necesita permisos.
            </p>
          ) : (
            <div>
              <p className={cx(ui.overline, 'mb-2')}>Secciones del panel</p>
              <div className="flex flex-wrap gap-2">
                {modules.map((m) => (
                  <ChipToggle
                    key={m}
                    on={mods.includes(m)}
                    disabled={busy}
                    onClick={async () => {
                      const next = toggleIn(mods, m);
                      setMods(next);
                      if (!(await patch({ modules: next }, 'Guardado'))) setMods(mods);
                    }}
                  >
                    {MODULE_LABELS[m]?.label ?? m}
                  </ChipToggle>
                ))}
              </div>
              {user.scope === 'COUNTRY' ? (
                <p className={cx(ui.hint, 'mt-2')}>
                  Banners y Noticias los edita el equipo regional: aunque los actives, una cuenta de país no puede cambiarlos.
                </p>
              ) : null}
            </div>
          )}

          {user.scope === 'COUNTRY' ? (
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className={ui.overline}>Campos de película que puede cambiar en su país</p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={busy}
                    className={cx(ui.btnGhost, ui.btnSm)}
                    onClick={async () => {
                      setFields(fieldPermissions);
                      await patch({ fieldPermissions }, 'Guardado');
                    }}
                  >
                    Todos
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className={cx(ui.btnGhost, ui.btnSm)}
                    onClick={async () => {
                      setFields([]);
                      await patch({ fieldPermissions: [] }, 'Guardado');
                    }}
                  >
                    Ninguno
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {fieldPermissions.map((f) => (
                  <ChipToggle
                    key={f}
                    on={fields.includes(f)}
                    disabled={busy}
                    onClick={async () => {
                      const next = toggleIn(fields, f);
                      setFields(next);
                      if (!(await patch({ fieldPermissions: next }, 'Guardado'))) setFields(fields);
                    }}
                  >
                    {FIELD_LABELS[f] ?? f}
                  </ChipToggle>
                ))}
              </div>
            </div>
          ) : null}

          <form
            className="flex flex-col gap-2 sm:flex-row sm:items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              if (password.length < 8) return;
              if (await patch({ password }, 'Contraseña cambiada')) setPassword('');
            }}
          >
            <Field label="Nueva contraseña" hint="Mínimo 8 caracteres. Avisale a la persona por un canal seguro." className="flex-1">
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cx(ui.input, 'pl-9')}
                />
              </div>
            </Field>
            <button type="submit" disabled={busy || password.length < 8} className={cx(ui.btnSecondary, 'sm:mb-[22px]')}>
              Cambiar contraseña
            </button>
          </form>
        </div>
      ) : null}
    </li>
  );
}

export default function AdminUsersClient({ secret }: { secret: string }) {
  const [items, setItems] = useState<UserRow[]>([]);
  const [me, setMe] = useState<Me | null>(null);
  const [fieldPermissions, setFieldPermissions] = useState<string[]>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [scope, setScope] = useState<Scope>('COUNTRY');
  const [country, setCountry] = useState('AR');
  const [newModules, setNewModules] = useState<string[]>(['films', 'site', 'newsletter']);
  const [newFields, setNewFields] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/${secret}/users`, { credentials: 'include' });
    const j = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setErr(j.error === 'forbidden' ? 'Tu usuario no puede gestionar cuentas.' : 'No se pudieron cargar los usuarios.');
      return;
    }
    setItems(j.items ?? []);
    setMe(j.me ?? null);
    setFieldPermissions(j.fieldPermissions ?? []);
    setModules(j.modules ?? []);
    setCountries(j.countries ?? []);
    setNewFields((prev) => (prev.length ? prev : (j.fieldPermissions ?? [])));
  }, [secret]);

  useEffect(() => {
    void load();
  }, [load]);

  const scopeOptions: Scope[] = me?.scope === 'SUPERADMIN' ? ['COUNTRY', 'REGIONAL', 'EU', 'SUPERADMIN'] : ['COUNTRY'];
  const countryOptions = useMemo(() => {
    if (me?.scope === 'EU') return countries.filter((c) => c === 'ES');
    if (me?.scope === 'REGIONAL') return countries.filter((c) => c !== 'ES');
    return countries;
  }, [countries, me]);

  useEffect(() => {
    if (countryOptions.length && !countryOptions.includes(country)) setCountry(countryOptions[0]);
  }, [countryOptions, country]);

  async function patchUser(id: string, body: Record<string, unknown>): Promise<boolean> {
    setErr(null);
    const res = await fetch(`/api/admin/${secret}/users`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...body }),
    });
    if (!res.ok) {
      setErr('No se pudo guardar el cambio.');
      return false;
    }
    const j = (await res.json().catch(() => ({}))) as { item?: UserRow };
    if (j.item) setItems((prev) => prev.map((u) => (u.id === id ? { ...u, ...j.item } : u)));
    return true;
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (password.length < 8) {
      setErr('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/${secret}/users`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          scope,
          country: scope === 'COUNTRY' ? country : null,
          modules: newModules,
          fieldPermissions: scope === 'COUNTRY' ? newFields : [],
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(
          j.error === 'forbidden'
            ? 'No podés crear ese tipo de cuenta.'
            : j.error === 'invalid_user'
              ? 'Completá usuario y contraseña.'
              : 'No se pudo crear la cuenta (¿el usuario ya existe?).',
        );
        return;
      }
      setUsername('');
      setPassword('');
      setCreating(false);
      await load();
    } finally {
      setBusy(false);
    }
  }

  const groups: { label: string; scopes: Scope[] }[] = [
    { label: 'Superadmin', scopes: ['SUPERADMIN'] },
    { label: 'Regionales', scopes: ['REGIONAL', 'EU'] },
    { label: 'Países', scopes: ['COUNTRY'] },
  ];

  const sorted = items.slice().sort((a, b) => (a.country ?? '').localeCompare(b.country ?? '') || a.username.localeCompare(b.username));

  return (
    <div>
      <PageHeader
        title="Usuarios"
        subtitle="Cuentas del panel. Cada país edita solo su versión; los regionales gestionan su región."
        actions={
          me && me.scope !== 'COUNTRY' ? (
            <button type="button" className={ui.btnPrimary} onClick={() => setCreating((v) => !v)}>
              <UserPlus className="h-4 w-4" />
              Nuevo usuario
            </button>
          ) : null
        }
      />

      {err ? (
        <div className="mb-5">
          <Notice tone="danger" title={err} />
        </div>
      ) : null}

      {creating ? (
        <Card
          className="mb-6"
          title="Nuevo usuario"
          description="Elegí qué alcance tiene y a qué secciones entra."
          actions={
            <button type="button" className={ui.iconBtn} onClick={() => setCreating(false)} aria-label="Cerrar">
              <X className="h-4 w-4" />
            </button>
          }
        >
          <form onSubmit={createUser} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Field label="Usuario" required>
                <input className={ui.input} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" />
              </Field>
              <Field label="Contraseña" required hint="Mínimo 8 caracteres">
                <input
                  className={ui.input}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </Field>
              <Field label="Alcance">
                <select className={ui.select} value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
                  {scopeOptions.map((s) => (
                    <option key={s} value={s}>
                      {SCOPE_LABEL[s]}
                    </option>
                  ))}
                </select>
              </Field>
              {scope === 'COUNTRY' ? (
                <Field label="País">
                  <select className={ui.select} value={country} onChange={(e) => setCountry(e.target.value)}>
                    {countryOptions.map((c) => (
                      <option key={c} value={c}>
                        {countryName(c)}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : null}
            </div>

            {scope !== 'SUPERADMIN' ? (
              <div>
                <p className={cx(ui.overline, 'mb-2')}>Secciones</p>
                <div className="flex flex-wrap gap-2">
                  {modules.map((m) => (
                    <ChipToggle
                      key={m}
                      on={newModules.includes(m)}
                      onClick={() => setNewModules((p) => (p.includes(m) ? p.filter((x) => x !== m) : [...p, m]))}
                    >
                      {MODULE_LABELS[m]?.label ?? m}
                    </ChipToggle>
                  ))}
                </div>
              </div>
            ) : null}

            {scope === 'COUNTRY' ? (
              <div>
                <p className={cx(ui.overline, 'mb-2')}>Campos de película</p>
                <div className="flex flex-wrap gap-2">
                  {fieldPermissions.map((f) => (
                    <ChipToggle
                      key={f}
                      on={newFields.includes(f)}
                      onClick={() => setNewFields((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))}
                    >
                      {FIELD_LABELS[f] ?? f}
                    </ChipToggle>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex gap-2">
              <button type="submit" disabled={busy || !username.trim()} className={ui.btnPrimary}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                Crear usuario
              </button>
              <button type="button" className={ui.btnGhost} onClick={() => setCreating(false)}>
                Cancelar
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-[18px] bg-adm-card" />
          ))}
        </div>
      ) : items.length === 0 && !err ? (
        <EmptyState icon={Lock} title="No hay cuentas para mostrar" />
      ) : (
        <div className="space-y-6">
          {groups.map((g) => {
            const rows = sorted.filter((u) => g.scopes.includes(u.scope));
            if (!rows.length) return null;
            return (
              <section key={g.label}>
                <p className={cx(ui.overline, 'mb-2 px-1')}>
                  {g.label} · {rows.length}
                </p>
                <ul className="space-y-2">
                  {rows.map((u) => (
                    <UserCard
                      key={u.id}
                      user={u}
                      modules={modules}
                      fieldPermissions={fieldPermissions}
                      isMe={me?.id === u.id}
                      onPatch={patchUser}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
