'use client';

import { useEffect, useState } from 'react';
import { COUNTRY_LABELS, type CountryCode } from '@/lib/countries';

type UserRow = {
  id: string;
  username: string;
  scope: string;
  country: string | null;
  modulesJson: string;
  fieldPermissionsJson: string;
};

export default function AdminUsersClient({ secret }: { secret: string }) {
  const [items, setItems] = useState<UserRow[]>([]);
  const [fieldPermissions, setFieldPermissions] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [scope, setScope] = useState('COUNTRY');
  const [country, setCountry] = useState('AR');
  const [fields, setFields] = useState<string[]>(['title']);

  async function load() {
    const res = await fetch(`/api/admin/${secret}/users`, { credentials: 'include' });
    const j = await res.json();
    if (!res.ok) {
      setErr(j.error ?? 'No se pudieron cargar usuarios');
      return;
    }
    setItems(j.items ?? []);
    setFieldPermissions(j.fieldPermissions ?? []);
    setCountries(j.countries ?? []);
  }

  useEffect(() => {
    void load();
  }, [secret]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const res = await fetch(`/api/admin/${secret}/users`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password,
        scope,
        country: scope === 'COUNTRY' ? country : null,
        modules: ['films', 'press', 'home'],
        fieldPermissions: fields,
      }),
    });
    const j = await res.json();
    if (!res.ok) {
      setErr(j.error ?? 'No se pudo crear');
      return;
    }
    setUsername('');
    setPassword('');
    await load();
  }

  async function saveFields(id: string, next: string[]) {
    await fetch(`/api/admin/${secret}/users`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, fieldPermissions: next }),
    });
    await load();
  }

  return (
    <div className="space-y-8">
      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <form onSubmit={createUser} className="grid gap-3 rounded-xl border border-zinc-800 p-4 sm:grid-cols-2">
        <h2 className="sm:col-span-2 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Nuevo usuario
        </h2>
        <input
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          placeholder="Usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          placeholder="Contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          <option value="COUNTRY">País</option>
          <option value="REGIONAL">Regional Latam</option>
          <option value="EU">EU / España</option>
          <option value="SUPERADMIN">Superadmin</option>
        </select>
        {scope === 'COUNTRY' ? (
          <select
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {COUNTRY_LABELS[c as CountryCode] ?? c}
              </option>
            ))}
          </select>
        ) : (
          <div />
        )}
        <div className="sm:col-span-2 flex flex-wrap gap-2">
          {fieldPermissions.map((f) => (
            <label key={f} className="flex items-center gap-1 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={fields.includes(f)}
                onChange={(e) =>
                  setFields((prev) => (e.target.checked ? [...prev, f] : prev.filter((x) => x !== f)))
                }
              />
              {f}
            </label>
          ))}
        </div>
        <button type="submit" className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black">
          Crear
        </button>
      </form>

      <ul className="space-y-3">
        {items.map((u) => {
          const perms: string[] = (() => {
            try {
              return JSON.parse(u.fieldPermissionsJson);
            } catch {
              return [];
            }
          })();
          return (
            <li key={u.id} className="rounded-xl border border-zinc-800 p-4">
              <p className="text-sm font-medium text-white">
                {u.username}{' '}
                <span className="text-zinc-500">
                  {u.scope}
                  {u.country ? ` · ${u.country}` : ''}
                </span>
              </p>
              {u.scope === 'COUNTRY' ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {fieldPermissions.map((f) => (
                    <label key={f} className="flex items-center gap-1 text-xs text-zinc-400">
                      <input
                        type="checkbox"
                        checked={perms.includes(f)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...perms, f]
                            : perms.filter((x) => x !== f);
                          void saveFields(u.id, next);
                        }}
                      />
                      {f}
                    </label>
                  ))}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
