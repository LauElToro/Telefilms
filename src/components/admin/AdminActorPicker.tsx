'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Search, UserRound, X } from 'lucide-react';
import { EmptyState, cx, ui } from '@/components/admin/ui';

export type PickedActor = { id?: string; name: string };

type Suggestion = { id: string; name: string; films: number };

type Props = {
  secret: string;
  value: PickedActor[];
  onChange: (next: PickedActor[]) => void;
  disabled?: boolean;
};

function key(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export default function AdminActorPicker({ secret, value, onChange, disabled }: Props) {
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

  const rowBtn =
    'inline-flex h-7 w-7 items-center justify-center rounded-[7px] text-adm-subtle transition-colors hover:bg-adm-card hover:text-adm-fg disabled:opacity-30';

  return (
    <div className={cx('space-y-3', disabled && 'pointer-events-none opacity-60')}>
      <div ref={boxRef} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
        <input
          value={draft}
          disabled={disabled}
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
          placeholder="Buscar un actor guardado o escribir uno nuevo…"
          className={cx(ui.input, 'pl-9')}
          aria-label="Buscar o agregar actor"
          aria-autocomplete="list"
        />
        {open && options.length ? (
          <ul
            role="listbox"
            className="absolute z-20 mt-1.5 max-h-72 w-full overflow-auto rounded-[12px] border border-adm-line-strong bg-adm-card p-1 shadow-2xl"
          >
            {options.map((opt, i) => (
              <li key={`${opt.kind}-${opt.actor.id ?? opt.actor.name}`} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => add(opt.actor)}
                  onMouseEnter={() => setActive(i)}
                  className={cx(
                    'flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-left text-[13px]',
                    i === active ? 'bg-adm-raised text-adm-fg' : 'text-adm-muted',
                  )}
                >
                  {opt.kind === 'new' ? (
                    <>
                      <Plus className="h-4 w-4 shrink-0 text-adm-accent-fg" />
                      <span>
                        Crear actor <strong className="text-adm-fg">«{opt.actor.name}»</strong>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 truncate">{opt.actor.name}</span>
                      <span className="shrink-0 text-xs text-adm-subtle">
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

      {value.length ? (
        <ol className="space-y-1.5">
          {value.map((a, i) => (
            <li
              key={`${a.id ?? 'new'}-${a.name}`}
              className="flex items-center gap-2.5 rounded-[10px] border border-adm-line bg-adm-raised/50 py-1.5 pl-2 pr-1.5 text-[13px] text-adm-fg"
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-adm-card text-[11px] font-bold tabular-nums text-adm-muted ring-1 ring-adm-line">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{a.name}</span>
              {!a.id ? (
                <span className="rounded-full bg-adm-accent/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-adm-accent-fg">
                  nuevo
                </span>
              ) : null}
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={rowBtn} aria-label={`Subir ${a.name}`}>
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                className={rowBtn}
                aria-label={`Bajar ${a.name}`}
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, k) => k !== i))}
                className={cx(rowBtn, 'hover:text-adm-danger')}
                aria-label={`Quitar ${a.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          icon={UserRound}
          title="Sin actores cargados"
          description="Buscá arriba. Si el actor no existe, se crea al elegir «Crear actor»."
        />
      )}
    </div>
  );
}
