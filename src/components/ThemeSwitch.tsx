'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'diamond.palette';

/** chrome, menu, band, soft, footer: light = papel, dark = espresso o navy. */
export const PALETTES = {
  1: 'ddddd',
  2: 'ddddd',
  3: 'lllld',
  4: 'ddldd',
  5: 'lddld',
  6: 'ddddd',
  7: 'ddddd',
  8: 'lllll',
  9: 'llddd',
  10: 'ddldd',
} as const;

const THEMES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
type Palette = (typeof THEMES)[number];

export function applyPalette(palette: Palette) {
  const spec = PALETTES[palette];
  const root = document.documentElement;
  root.dataset.palette = String(palette);
  root.dataset.chrome = spec[0] === 'l' ? 'light' : 'dark';
  root.dataset.menu = spec[1] === 'l' ? 'light' : 'dark';
  root.dataset.band = spec[2] === 'l' ? 'light' : 'dark';
  root.dataset.soft = spec[3] === 'l' ? 'light' : 'dark';
  root.dataset.footer = spec[4] === 'l' ? 'light' : 'dark';
  try {
    window.localStorage.setItem(STORAGE_KEY, String(palette));
  } catch {
    // ignore
  }
}

function readPalette(): Palette {
  const value = Number(document.documentElement.dataset.palette);
  if (value >= 1 && value <= 10) return value as Palette;
  return 1;
}

export default function ThemeSwitch() {
  const [palette, setPalette] = useState<Palette>(1);

  useEffect(() => {
    const current = readPalette();
    applyPalette(current);
    setPalette(current);
  }, []);

  return (
    <div
      data-palette-switch
      role="radiogroup"
      aria-label="Themes"
      style={{
        position: 'fixed',
        right: '1rem',
        bottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
        zIndex: 60,
        display: 'grid',
        gridTemplateColumns: 'auto repeat(5, 1.65rem)',
        gap: '0.2rem 0.15rem',
        alignItems: 'center',
        borderRadius: '1rem',
        border: '1px solid rgba(246, 246, 247, 0.16)',
        background: '#211915',
        padding: '0.45rem 0.45rem 0.45rem 0.75rem',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)',
      }}
    >
      <span
        className="font-ui text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F6F6F7]"
        style={{ gridRow: '1 / span 2', paddingRight: '0.35rem' }}
      >
        Themes
      </span>
      {THEMES.map((theme) => {
        const active = palette === theme;
        return (
          <button
            key={theme}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Theme ${theme}`}
            onClick={() => {
              applyPalette(theme);
              setPalette(theme);
            }}
            className="flex h-6 w-6 items-center justify-center rounded-full font-ui text-[11px] font-semibold"
            style={{
              background: active ? '#FFBC00' : 'transparent',
              color: active ? '#211915' : 'rgba(246, 246, 247, 0.82)',
            }}
          >
            {theme}
          </button>
        );
      })}
    </div>
  );
}
