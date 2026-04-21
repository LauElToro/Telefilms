'use client';

import Link from 'next/link';

export default function AdminNav({ secret }: { secret: string }) {
  const b = `/admin/${secret}`;

  async function logout() {
    await fetch(`/api/admin/${secret}/auth`, {
      method: 'DELETE',
      credentials: 'include',
    });
    window.location.href = `${b}/login`;
  }

  const link =
    'rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white';

  return (
    <nav className="mb-8 flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-4">
      <Link href={b} className={link}>
        Panel
      </Link>
      <Link href={`${b}/films`} className={link}>
        Películas
      </Link>
      <Link href={`${b}/press`} className={link}>
        Prensa
      </Link>
      <Link href={`${b}/site`} className={link}>
        Sitio web
      </Link>
      <button
        type="button"
        onClick={() => void logout()}
        className="ml-auto rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white"
      >
        Cerrar sesión
      </button>
    </nav>
  );
}
