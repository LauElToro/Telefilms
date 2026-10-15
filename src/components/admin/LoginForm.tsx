'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, User } from 'lucide-react';
import { LOGO_SRC } from '@/components/admin/AdminLogo';
import { cx, ui } from '@/components/admin/ui';

type Props = { secret: string; posters?: string[] };

export default function LoginForm({ secret, posters = [] }: Props) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${secret}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setErr(j.error === 'invalid_credentials' ? 'Usuario o contraseña incorrectos.' : 'Error al iniciar sesión.');
        return;
      }
      router.replace(`/admin/${secret}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const cols = [0, 1, 2].map((c) => posters.filter((_, i) => i % 3 === c));

  return (
    <div className="grid min-h-screen bg-adm-bg lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative hidden overflow-hidden border-r border-adm-line bg-adm-side lg:block">
        {posters.length ? (
          <div className="absolute inset-0 grid -rotate-6 scale-125 grid-cols-3 gap-4 p-6 opacity-50" aria-hidden>
            {cols.map((col, i) => (
              <div key={i} className={cx('flex flex-col gap-4', i === 1 && '-translate-y-16')}>
                {col.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="aspect-[2/3] w-full rounded-[14px] object-cover" />
                ))}
              </div>
            ))}
          </div>
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-adm-side via-adm-side/80 to-adm-side/30" aria-hidden />
        <div className="relative flex h-full flex-col justify-end p-12">
          <p className="max-w-md text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-adm-fg">
            Todo el catálogo de Diamond Films, en un solo lugar.
          </p>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-adm-muted">
            Películas, banners, noticias y la configuración de cada país.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[380px]">
          <Image
            src={LOGO_SRC}
            alt="Diamond Films"
            width={441}
            height={333}
            priority
            className="adm-logo mb-8 h-12 w-auto object-contain"
          />
          <h1 className="text-[26px] font-extrabold tracking-[-0.03em] text-adm-fg">Ingresá al panel</h1>
          <p className="mt-1.5 text-[15px] text-adm-muted">Usá la cuenta de tu país o región.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="adm-user" className={cx(ui.label, 'mb-1.5 block')}>
                Usuario
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                <input
                  id="adm-user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  className={cx(ui.input, 'h-11 pl-9')}
                  placeholder="ej. ar, latam, admin"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="adm-pass" className={cx(ui.label, 'mb-1.5 block')}>
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
                <input
                  id="adm-pass"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className={cx(ui.input, 'h-11 pl-9 pr-10')}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[8px] text-adm-subtle hover:text-adm-fg"
                  aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {err ? (
              <p role="alert" className="rounded-[10px] border border-adm-danger/30 bg-adm-danger/10 px-3 py-2 text-[13px] text-adm-danger">
                {err}
              </p>
            ) : null}
            <button type="submit" disabled={loading} className={cx(ui.btnPrimary, 'h-11 w-full text-sm')}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
