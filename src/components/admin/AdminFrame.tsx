'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Clapperboard,
  Contact,
  ExternalLink,
  GalleryHorizontalEnd,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Ticket,
  Moon,
  Newspaper,
  Sun,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { LOGO_SRC } from '@/components/admin/AdminLogo';
import { applyAdminTheme, readAdminTheme, type AdminTheme } from '@/components/admin/adminTheme';
import { cx, ui } from '@/components/admin/ui';

export type AdminNavKey =
  | 'dashboard'
  | 'films'
  | 'cinemas'
  | 'actors'
  | 'banners'
  | 'press'
  | 'site'
  | 'newsletter'
  | 'meta'
  | 'users';

type NavItem = { key: AdminNavKey; label: string; path: string; icon: LucideIcon };

const ITEMS: Record<AdminNavKey, NavItem> = {
  dashboard: { key: 'dashboard', label: 'Panel', path: '', icon: LayoutDashboard },
  films: { key: 'films', label: 'Películas', path: '/films', icon: Clapperboard },
  cinemas: { key: 'cinemas', label: 'Cines', path: '/cinemas', icon: Ticket },
  actors: { key: 'actors', label: 'Actores', path: '/actors', icon: Contact },
  banners: { key: 'banners', label: 'Banners de portada', path: '/films/banners', icon: GalleryHorizontalEnd },
  press: { key: 'press', label: 'Noticias', path: '/press', icon: Newspaper },
  site: { key: 'site', label: 'Sitio web', path: '/site', icon: Globe },
  newsletter: { key: 'newsletter', label: 'Newsletter', path: '/newsletter', icon: Mail },
  meta: { key: 'meta', label: 'Meta', path: '/meta', icon: Megaphone },
  users: { key: 'users', label: 'Usuarios', path: '/users', icon: Users },
};

const GROUPS: { label: string | null; keys: AdminNavKey[] }[] = [
  { label: null, keys: ['dashboard'] },
  { label: 'Contenido', keys: ['films', 'cinemas', 'actors', 'banners', 'press'] },
  { label: 'Sitio', keys: ['site', 'newsletter', 'meta'] },
  { label: 'Administración', keys: ['users'] },
];

const CRUMB_LABELS: Record<string, string> = {
  films: 'Películas',
  cinemas: 'Cines',
  actors: 'Actores',
  banners: 'Banners de portada',
  press: 'Noticias',
  site: 'Sitio web',
  newsletter: 'Newsletter',
  meta: 'Meta',
  users: 'Usuarios',
  new: 'Nueva',
  edit: 'Editar',
};

function activeKey(rest: string): AdminNavKey {
  if (rest.startsWith('/films/banners')) return 'banners';
  if (rest.startsWith('/films')) return 'films';
  if (rest.startsWith('/cinemas')) return 'cinemas';
  if (rest.startsWith('/actors')) return 'actors';
  if (rest.startsWith('/press')) return 'press';
  if (rest.startsWith('/site')) return 'site';
  if (rest.startsWith('/newsletter')) return 'newsletter';
  if (rest.startsWith('/meta')) return 'meta';
  if (rest.startsWith('/users')) return 'users';
  return 'dashboard';
}

function initials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

type Props = {
  secret: string;
  nav: AdminNavKey[];
  user: { username: string; scope: string } | null;
  children: React.ReactNode;
};

export default function AdminFrame({ secret, nav, user, children }: Props) {
  const base = `/admin/${secret}`;
  const pathname = usePathname() ?? base;
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : '';
  const current = activeKey(rest);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<AdminTheme>('dark');

  useEffect(() => setTheme(readAdminTheme()), []);
  useEffect(() => setOpen(false), [pathname]);

  const allowed = new Set(nav);

  const segments = rest.split('/').filter(Boolean);
  const crumbs: { label: string; href?: string }[] = [{ label: 'Panel', href: base }];
  let acc = base;
  for (const seg of segments) {
    acc += `/${seg}`;
    const label = CRUMB_LABELS[seg];
    if (label) crumbs.push({ label, href: acc });
  }
  if (crumbs.length > 1) delete crumbs[crumbs.length - 1].href;
  else delete crumbs[0].href;

  async function logout() {
    await fetch(`/api/admin/${secret}/auth`, { method: 'DELETE', credentials: 'include' });
    window.location.href = `${base}/login`;
  }

  function toggleTheme() {
    const next: AdminTheme = theme === 'dark' ? 'light' : 'dark';
    applyAdminTheme(next);
    setTheme(next);
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[60px] shrink-0 items-center justify-between gap-2 px-5">
        <Link href={base} className="inline-flex h-9 items-center" aria-label="Diamond Films · Panel">
          <Image
            src={LOGO_SRC}
            alt="Diamond Films"
            width={441}
            height={333}
            priority
            className="adm-logo h-9 w-auto object-contain"
          />
        </Link>
        <button type="button" onClick={() => setOpen(false)} className={cx(ui.iconBtn, 'lg:hidden')} aria-label="Cerrar menú">
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 pt-2" aria-label="Secciones del panel">
        {GROUPS.map((g) => {
          const items = g.keys.filter((k) => allowed.has(k));
          if (!items.length) return null;
          return (
            <div key={g.label ?? 'root'}>
              {g.label ? <p className={cx(ui.overline, 'mb-1.5 px-2.5')}>{g.label}</p> : null}
              <ul className="space-y-0.5">
                {items.map((k) => {
                  const item = ITEMS[k];
                  const on = current === k;
                  const Icon = item.icon;
                  return (
                    <li key={k}>
                      <Link
                        href={`${base}${item.path}`}
                        aria-current={on ? 'page' : undefined}
                        className={cx(
                          'relative flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] transition-colors',
                          on
                            ? 'bg-adm-accent/12 font-bold text-adm-accent-fg'
                            : 'font-medium text-adm-muted hover:bg-adm-raised hover:text-adm-fg',
                        )}
                      >
                        {on ? (
                          <span className="absolute -left-3 top-1/2 h-[26px] w-[3px] -translate-y-1/2 rounded-r-full bg-adm-accent" aria-hidden />
                        ) : null}
                        <Icon className="h-4 w-4 shrink-0" aria-hidden />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {user ? (
        <div className="shrink-0 border-t border-adm-line p-3">
          <div className="flex items-center gap-3 rounded-[12px] border border-adm-line bg-adm-raised/60 p-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-adm-accent text-xs font-extrabold text-white">
              {initials(user.username)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-adm-fg">{user.username}</p>
              <p className="truncate text-[11px] text-adm-muted">{user.scope}</p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-adm-muted hover:bg-adm-card hover:text-adm-danger"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="min-h-screen bg-adm-bg text-adm-fg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-adm-line bg-adm-side lg:block">
        {sidebar}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-adm-line bg-adm-side shadow-2xl">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[60px] items-center gap-3 border-b border-adm-line bg-adm-header px-4 backdrop-blur-xl sm:px-6">
          <button type="button" onClick={() => setOpen(true)} className={cx(ui.iconBtn, 'lg:hidden')} aria-label="Abrir menú">
            <Menu className="h-4 w-4" />
          </button>
          <nav aria-label="Ruta" className="min-w-0 flex-1">
            <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
              {crumbs.map((c, i) => (
                <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
                  {i > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0 text-adm-subtle" aria-hidden /> : null}
                  {c.href ? (
                    <Link href={c.href} className="truncate text-adm-muted hover:text-adm-fg">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="truncate font-bold text-adm-fg">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <a href="/" target="_blank" rel="noreferrer" className={cx(ui.btnSecondary, 'hidden sm:inline-flex')}>
              <ExternalLink className="h-4 w-4" aria-hidden />
              Ver sitio
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className={ui.iconBtn}
              aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'}
              title={theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1240px] px-4 pb-12 pt-7 sm:px-[26px]">{children}</main>
      </div>
    </div>
  );
}
