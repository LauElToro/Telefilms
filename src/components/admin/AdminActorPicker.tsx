'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, X } from 'lucide-react';

export type PickedActor = { id?: string; name: string };

type Suggestion = { id: string; name: string; films: number };

type Props = {
  secret: string;
  value: PickedActor[];
  onChange: (next: PickedActor[]) => void;
  fieldLabel: string;
  fieldInput: string;
};

function key(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export default function AdminActorPicker({ secret, value, onChange, fieldLabel, fieldInput }: Props) {
  const [draft, setDraft] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const pickedKeys = new Set(value.map((a) => key(a.name)));
  const q = draft.trim();

  useEffect(() => {
    if (!q) {
      setSuggestions([]);
      return;
    }
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/admin/${secret}/actors?q=${encodeURIComponent(q)}&limit=8`,
          { credentials: 'include', signal: ctrl.signal },
        );
        if (!res.ok) return;
        const j = (await res.json()) as { items: Suggestion[] };
        setSuggestions(j.items ?? []);
        setActive(0);
      } catch {
        /* búsqueda cancelada */
      }
    }, 180);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [q, secret]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const visible = suggestions.filter((s) => !pickedKeys.has(key(s.name)));
  const exact = suggestions.some((s) => key(s.name) === key(q));
  const canCreate = Boolean(q) && !exact && !pickedKeys.has(key(q));
  const options: { kind: 'existing' | 'new'; actor: PickedActor; films?: number }[] = [
    ...visible.map((s) => ({ kind: 'existing' as const, actor: { id: s.id, name: s.name }, films: s.films })),
    ...(canCreate ? [{ kind: 'new' as const, actor: { name: q.replace(/\s+/g, ' ') } }] : []),
  ];

  function add(actor: PickedActor) {
    if (pickedKeys.has(key(actor.name))) return;
    onChange([...value, actor]);
    setDraft('');
    setSuggestions([]);
    setOpen(false);
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div>
        <span className={fieldLabel}>Reparto</span>
        <p className="mt-1 text-xs text-zinc-500">
          Buscá entre los actores guardados o escribí un nombre nuevo para crearlo. El orden es el que se muestra en la
          ficha y es el mismo en ES y EN.
        </p>
      </div>

      {value.length ? (
        <ol className="space-y-1.5">
          {value.map((a, i) => (
            <li
              key={`${a.id ?? 'new'}-${a.name}`}
              className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-200"
            >
              <span className="w-5 shrink-0 text-right text-xs tabular-nums text-zinc-600">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{a.name}</span>
              {!a.id ? (
                <span className="rounded bg-brand-blue/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brand-blue">
                  nuevo
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="rounded p-1 text-zinc-500 hover:text-white disabled:opacity-30"
                aria-label={`Subir ${a.name}`}
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                className="rounded p-1 text-zinc-500 hover:text-white disabled:opacity-30"
                aria-label={`Bajar ${a.name}`}
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, k) => k !== i))}
                className="rounded p-1 text-zinc-500 hover:text-red-400"
                aria-label={`Quitar ${a.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-lg border border-dashed border-zinc-800 px-3 py-2 text-xs text-zinc-500">
          Sin actores cargados.
        </p>
      )}

      <div ref={boxRef} className="relative">
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((n) => Math.min(n + 1, options.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((n) => Math.max(n - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const opt = options[active] ?? options[0];
              if (opt) add(opt.actor);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder="Buscar o agregar actor…"
          className={fieldInput}
          aria-label="Buscar o agregar actor"
          aria-autocomplete="list"
        />
        {open && options.length ? (
          <ul
            role="listbox"
            className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-zinc-700 bg-zinc-900 py-1 shadow-xl"
          >
            {options.map((opt, i) => (
              <li key={`${opt.kind}-${opt.actor.id ?? opt.actor.name}`} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => add(opt.actor)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
                    i === active ? 'bg-zinc-800 text-white' : 'text-zinc-300'
                  }`}
                >
                  {opt.kind === 'new' ? (
                    <>
                      <Plus className="h-4 w-4 shrink-0 text-brand-blue" />
                      <span>
                        Crear actor <strong className="text-white">«{opt.actor.name}»</strong>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 truncate">{opt.actor.name}</span>
                      <span className="shrink-0 text-xs text-zinc-500">
                        {opt.films} {opt.films === 1 ? 'película' : 'películas'}
                      </span>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
