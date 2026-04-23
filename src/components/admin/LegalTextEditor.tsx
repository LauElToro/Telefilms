'use client';

import React, { useMemo } from 'react';
import type { LegalBlock } from '@/lib/legalText';
import { parseLegalText, serializeLegalBlocks } from '@/lib/legalText';

type Props = {
  label: string;
  value: string;
  onChange: (next: string) => void;
  hint?: string;
};

function updateBlock(blocks: LegalBlock[], idx: number, next: LegalBlock) {
  return blocks.map((b, i) => (i === idx ? next : b));
}

function removeEmptyBlocks(blocks: LegalBlock[]) {
  return blocks.filter((b) => {
    if (b.type === 'h2') return b.text.trim().length > 0;
    if (b.type === 'p') return b.text.trim().length > 0;
    return b.items.some((it) => it.trim().length > 0);
  });
}

export default function LegalTextEditor({ label, value, onChange, hint }: Props) {
  const blocks = useMemo(() => parseLegalText(value), [value]);

  function commit(nextBlocks: LegalBlock[]) {
    onChange(serializeLegalBlocks(removeEmptyBlocks(nextBlocks)));
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-zinc-500">{value.length.toLocaleString()} caracteres</p>
      </div>
      {hint ? <p className="mt-2 text-xs text-zinc-500">{hint}</p> : null}

      <article className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-5">
        <div className="mx-auto max-w-2xl">
          {blocks.length ? null : (
            <p className="text-sm text-zinc-500">
              Pegá texto o empezá escribiendo un título. Se guarda como texto plano.
            </p>
          )}

          {blocks.map((b, idx) => {
            if (b.type === 'h2') {
              return (
                <div key={idx} className="mt-8 first:mt-0">
                  <input
                    value={b.text}
                    onChange={(e) => commit(updateBlock(blocks, idx, { type: 'h2', text: e.target.value }))}
                    className="w-full bg-transparent text-base font-bold uppercase tracking-wide text-white outline-none placeholder:text-white/35"
                    placeholder="Título de sección…"
                  />
                </div>
              );
            }

            if (b.type === 'ul') {
              return (
                <div key={idx} className="mt-4">
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/80">
                    {b.items.map((it, j) => (
                      <li key={j}>
                        <input
                          value={it}
                          onChange={(e) => {
                            const items = b.items.map((x, k) => (k === j ? e.target.value : x));
                            commit(updateBlock(blocks, idx, { type: 'ul', items }));
                          }}
                          className="w-full bg-transparent text-sm text-white/80 outline-none placeholder:text-white/30"
                          placeholder="Elemento de lista…"
                        />
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      commit(updateBlock(blocks, idx, { type: 'ul', items: [...b.items, ''] }));
                    }}
                    className="mt-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/[0.07] hover:text-white"
                  >
                    + Agregar ítem
                  </button>
                </div>
              );
            }

            return (
              <div key={idx} className="mt-4">
                <textarea
                  value={b.text}
                  onChange={(e) => commit(updateBlock(blocks, idx, { type: 'p', text: e.target.value }))}
                  rows={Math.min(10, Math.max(3, Math.ceil((b.text.length + 1) / 120)))}
                  className="w-full resize-none bg-transparent text-sm leading-relaxed text-white/80 outline-none placeholder:text-white/30"
                  placeholder="Párrafo…"
                />
              </div>
            );
          })}

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => commit([...blocks, { type: 'h2', text: '' }])}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/[0.07] hover:text-white"
            >
              + Sección
            </button>
            <button
              type="button"
              onClick={() => commit([...blocks, { type: 'p', text: '' }])}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/[0.07] hover:text-white"
            >
              + Párrafo
            </button>
            <button
              type="button"
              onClick={() => commit([...blocks, { type: 'ul', items: [''] }])}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/[0.07] hover:text-white"
            >
              + Lista
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

