'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type Row = {
  id: number;
  contactEmail: string;
  socialJson: string;
};

type Props = { secret: string };

export default function SiteSettingsClient({ secret }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [contactEmail, setContactEmail] = useState('');
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');
  const [youtube, setYoutube] = useState('');
  const [facebook, setFacebook] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [linkedin, setLinkedin] = useState('');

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
        try {
          const s = JSON.parse(item.socialJson || '{}') as Record<string, string>;
          setInstagram(s.instagram ?? '');
          setTwitter(s.twitter ?? '');
          setYoutube(s.youtube ?? '');
          setFacebook(s.facebook ?? '');
          setTiktok(s.tiktok ?? '');
          setLinkedin(s.linkedin ?? '');
        } catch {
          /* ignore */
        }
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
        social: {
          instagram,
          twitter,
          youtube,
          facebook,
          tiktok,
          linkedin,
        },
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
        Estos datos se muestran en contacto, pie de página y como destino del formulario cuando
        configurás el envío por correo.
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
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white">Redes sociales</h2>
        <p className="text-xs text-zinc-500">URLs completas (https://…). Dejá vacío para ocultar el icono.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label}>Instagram</label>
            <input value={instagram} onChange={(e) => setInstagram(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label}>X / Twitter</label>
            <input value={twitter} onChange={(e) => setTwitter(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label}>YouTube</label>
            <input value={youtube} onChange={(e) => setYoutube(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label}>Facebook</label>
            <input value={facebook} onChange={(e) => setFacebook(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label}>TikTok</label>
            <input value={tiktok} onChange={(e) => setTiktok(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label}>LinkedIn</label>
            <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={input} />
          </div>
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
