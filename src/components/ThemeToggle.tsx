'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

const STORAGE_KEY = 'telefilms.theme';

function getCurrentTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'light' ? 'light' : 'dark';
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export default function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    setTheme(getCurrentTheme());
  }, []);

  const next = theme === 'dark' ? 'light' : 'dark';
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
      className={[
        'inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold backdrop-blur-md transition',
        isLight
          ? 'border border-slate-900/15 bg-white/70 text-slate-900 hover:border-brand-blue/40 hover:bg-white'
          : 'border border-white/15 bg-white/5 text-white/85 hover:border-brand-blue/40 hover:bg-white/10',
        className ?? '',
      ].join(' ')}
      aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
    >
      {theme === 'dark' ? (
        <>
          <Sun className="h-4 w-4" aria-hidden />
          <span>Claro</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4" aria-hidden />
          <span>Oscuro</span>
        </>
      )}
    </button>
  );
}

