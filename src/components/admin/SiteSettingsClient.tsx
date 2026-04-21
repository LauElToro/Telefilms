'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type Row = {
  id: number;
  contactEmail: string;
  contactAddress: string;
};

type Props = { secret: string };

export default function SiteSettingsClient({ secret }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [contactEmail, setContactEmail] = useState('');
  const [contactAddress, setContactAddress] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/${secret}/site`, { credentials: 'include' });
        if (!res.ok) {
          setMsg('No se pudo cargar la configuración');
          return;
        }
        const { item } = (await res.json()) as { item: Row };
        if (cancelled) return;
        setContactEmail(item.contactEmail ?? '');
        setContactAddress(item.contactAddress ?? '');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [secret]);

  async function save() {
    setSaving(true);
    setMsg(null);
    const res = await fetch(`/api/admin/${secret}/site`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contactEmail,
        contactAddress,
      }),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setMsg(j.error ?? 'Error al guardar');
      setSaving(false);
      return;
    }
    setMsg('Guardado.');
    router.refresh();
    setSaving(false);
  }

  if (loading) return <p className="text-zinc-500">Cargando…</p>;

  const label = 'mb-1 block text-xs text-zinc-400';
  const input =
    'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600';

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <p className="text-sm text-zinc-400">
        Solo se configuran el correo público y la dirección física (se muestran en contacto y pie
        de página).
      </p>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white">Contacto</h2>
        <div>
          <label htmlFor="site-email" className={label}>
            Correo público
          </label>
          <input
            id="site-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className={input}
            placeholder="contacto@ejemplo.com"
          />
        </div>
        <div>
          <label htmlFor="site-address" className={label}>
            Dirección física
          </label>
          <textarea
            id="site-address"
            value={contactAddress}
            onChange={(e) => setContactAddress(e.target.value)}
            rows={5}
            className={input}
            placeholder={'Calle y número\nCiudad · Código postal\nPaís'}
          />
        </div>
      </section>

      {msg ? <p className="text-sm text-zinc-300">{msg}</p> : null}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <button
          type="button"
          onClick={() => router.push(`/admin/${secret}`)}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Volver
        </button>
      </div>
    </div>
  );
}
