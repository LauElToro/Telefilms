'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { LOGO_HORIZONTAL_SRC } from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';

export default function AdminNav({ secret }: { secret: string }) {
  const b = `/admin/${secret}`;
  const pathname = usePathname();

  async function logout() {
    await fetch(`/api/admin/${secret}/auth`, {
      method: 'DELETE',
      credentials: 'include',
    });
    window.location.href = `${b}/login`;
  }

  const link =
    'rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white';
  const active =
    'rounded-lg px-3 py-2 text-sm text-white bg-zinc-800 ring-1 ring-white/10';

  function isActive(href: string) {
    return pathname === href;
  }

  return (
    <nav className="mb-8 flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-4">
      <Link
        href="/"
        className="mr-1 inline-flex items-center rounded-lg px-2 py-1.5 text-zinc-300 hover:bg-zinc-900 hover:text-white"
        aria-label="Telefilms"
        title="Telefilms"
      >
        <Image
          src={LOGO_HORIZONTAL_SRC}
          alt="Telefilms"
          width={480}
          height={120}
          className="h-8 w-auto max-w-[min(100%,200px)] object-contain object-left sm:h-9 sm:max-w-[240px]"
          priority
        />
      </Link>
      <Link href={b} className={isActive(b) ? active : link}>
        Panel
      </Link>
      <Link href={`${b}/films`} className={isActive(`${b}/films`) ? active : link}>
        Películas
      </Link>
      <Link href={`${b}/press`} className={isActive(`${b}/press`) ? active : link}>
        Prensa
      </Link>
      <Link href={`${b}/site`} className={isActive(`${b}/site`) ? active : link}>
        Sitio web
      </Link>
      <ThemeToggle className="ml-auto" />
      <button
        type="button"
        onClick={() => void logout()}
        className="rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white"
      >
        Cerrar sesión
      </button>
    </nav>
  );
}
