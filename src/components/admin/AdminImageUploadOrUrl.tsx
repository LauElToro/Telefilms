'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2, Upload } from 'lucide-react';

type SourceMode = 'url' | 'upload';

type IdealKind = 'poster' | 'banner' | 'press';

type Props = {
  secret: string;
  /** Carpeta bajo `/uploads/…`, ej. `films/img` o `press/img`. */
  blobPrefix: string;
  label: string;
  /** Texto bajo el título del bloque. */
  hint?: string;
  /** Muestra tamaños ideales según el tipo de imagen. */
  idealKind?: IdealKind;
  value: string;
  onValueChange: (url: string) => void;
  setMsg: (m: string | null) => void;
  /** Relación de aspecto aproximada de la vista previa. */
  previewAspect?: 'poster' | 'wide';
};

function IdealSizes({ kind }: { kind: IdealKind }) {
  if (kind === 'poster') {
    return (
      <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
        <p className="text-xs font-semibold text-zinc-300">Ideal de tamaños (poster vertical)</p>
        <ul className="mt-2 space-y-1 text-xs text-zinc-500">
          <li>
            <span className="text-zinc-400">Principal (2:3 / 1:1.5)</span>: 1000×1500 px (mínimo 600×900 px)
          </li>
          <li>
            <span className="text-zinc-400">Alta calidad</span>: 2000×3000 px (pantallas grandes/retina)
          </li>
          <li>
            <span className="text-zinc-400">Opciones 2:3</span>: 1200×1800 px / 1600×2400 px
          </li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">
          Igual, casi cualquier imagen puede quedar bien si tiene buena resolución y una proporción similar.
        </p>
      </div>
    );
  }

  if (kind === 'banner') {
    return (
      <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
        <p className="text-xs font-semibold text-zinc-300">Ideal de tamaños (banner / hero horizontal)</p>
        <ul className="mt-2 space-y-1 text-xs text-zinc-500">
          <li>
            <span className="text-zinc-400">Hero desktop (16:9)</span>: 1920×1080 px (mínimo 1280×720 px)
          </li>
          <li>
            <span className="text-zinc-400">Ultra-wide (21:9)</span>: 2560×1080 px (mínimo 1920×823 px aprox.)
          </li>
          <li>
            <span className="text-zinc-400">Banner “card” (3:1)</span>: 1500×500 px o 1800×600 px
          </li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">
          Igual, casi cualquier imagen puede quedar bien si tiene buena resolución y una proporción similar.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
      <p className="text-xs font-semibold text-zinc-300">Ideal de tamaños (prensa)</p>
      <ul className="mt-2 space-y-1 text-xs text-zinc-500">
        <li>
          <span className="text-zinc-400">Horizontal</span>: 1600×900 px (mínimo 1200×675 px)
        </li>
        <li>
          <span className="text-zinc-400">Vertical</span>: 1350×1800 px (mínimo 900×1200 px)
        </li>
        <li>
          <span className="text-zinc-400">Cuadrada (si aplica)</span>: 1200×1200 px
        </li>
      </ul>
      <p className="mt-2 text-xs text-zinc-500">
        Igual, casi cualquier imagen puede quedar bien si tiene buena resolución y una proporción similar.
      </p>
    </div>
  );
}

export default function AdminImageUploadOrUrl({
  secret,
  blobPrefix,
  label,
  hint,
  idealKind,
  value,
  onValueChange,
  setMsg,
  previewAspect = 'poster',
}: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<SourceMode>(() => (value.trim() ? 'url' : 'upload'));
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const clearFileInput = () => {
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeImage = () => {
    const ok = window.confirm('¿Eliminar esta imagen?');
    if (!ok) return;
    setMsg(null);
    onValueChange('');
    clearFileInput();
  };

  const setUrlMode = () => {
    setMode('url');
    clearFileInput();
  };

  const setUploadMode = () => {
    setMode('upload');
    onValueChange('');
    clearFileInput();
  };

  const upload = useCallback(
    async (file: File | null) => {
      const name = file?.name?.toLowerCase?.() ?? '';
      const ext = name.includes('.') ? name.split('.').pop() ?? '' : '';
      const isKnownImageByExt = new Set(['png', 'jpg', 'jpeg', 'webp', 'tif', 'tiff', 'gif', 'avif']).has(ext);
      const isImageMime = !!file?.type && file.type.startsWith('image/');
      if (!file || (!isImageMime && !isKnownImageByExt)) {
        if (file) setMsg('Elegí un archivo de imagen (JPG, PNG, WebP, TIF/TIFF…).');
        return;
      }
      setMsg(null);
      onValueChange('');
      setUploading(true);
      try {
        const form = new FormData();
        form.append('file', file);
        form.append('kind', 'image');
        form.append('prefix', blobPrefix);
        const res = await fetch(`/api/admin/${encodeURIComponent(secret)}/upload`, {
          method: 'POST',
          body: form,
          credentials: 'include',
        });
        const data = (await res.json()) as { url?: string; error?: string; detail?: string };
        if (!res.ok) {
          throw new Error(data.detail || data.error || 'Error al subir la imagen');
        }
        if (data.url) onValueChange(data.url);
        clearFileInput();
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Error al subir la imagen';
        setMsg(msg);
      } finally {
        setUploading(false);
      }
    },
    [blobPrefix, onValueChange, secret, setMsg],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragOver(false);
      const f = e.dataTransfer.files?.[0];
      void upload(f ?? null);
    },
    [upload],
  );

  const onUrlChange = (next: string) => {
    clearFileInput();
    onValueChange(next);
  };

  const dropZoneClass = [
    'relative flex min-h-[132px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-6 transition-colors',
    dragOver ? 'border-brand-blue bg-brand-blue/10' : 'border-zinc-600 bg-zinc-900/50',
    uploading ? 'pointer-events-none opacity-70' : '',
  ].join(' ');

  const previewBox =
    previewAspect === 'wide'
      ? 'aspect-video max-h-36 w-full max-w-md'
      : 'aspect-[2/3] max-h-44 w-28 sm:w-36';

  const tabBase =
    'flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors';
  const tabOn = 'bg-zinc-800 text-white shadow-sm';
  const tabOff = 'text-zinc-500 hover:text-zinc-300';

  return (
    <div className="block space-y-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 sm:col-span-2">
      <div>
        <span className="text-sm font-medium text-zinc-200">{label}</span>
        {hint ? <p className="mt-1 text-xs leading-relaxed text-zinc-500">{hint}</p> : null}
        {idealKind ? <IdealSizes kind={idealKind} /> : null}
      </div>

      <div
        className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 p-1"
        role="tablist"
        aria-label={`Origen de imagen: ${label}`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'url'}
          className={`${tabBase} ${mode === 'url' ? tabOn : tabOff}`}
          onClick={setUrlMode}
        >
          <Link2 className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
          Pegar URL
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'upload'}
          className={`${tabBase} ${mode === 'upload' ? tabOn : tabOff}`}
          onClick={setUploadMode}
        >
          <Upload className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
          Subir archivo
        </button>
      </div>

      <p className="text-xs text-zinc-500">
        Solo un origen a la vez: si subís un archivo se reemplaza la URL; si editás la URL se descarta el
        archivo elegido (sin subirlo).
      </p>

      {mode === 'url' ? (
        <div className="space-y-2">
          <label htmlFor={`${id}-url`} className="text-xs font-medium text-zinc-400">
            URL de la imagen
          </label>
          <input
            id={`${id}-url`}
            type="url"
            inputMode="url"
            placeholder="https://…"
            value={value}
            onChange={(e) => onUrlChange(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-brand-blue/60 focus:outline-none focus:ring-1 focus:ring-brand-blue/40"
          />
        </div>
      ) : (
        <div
          className={dropZoneClass}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <input
            ref={fileRef}
            id={id}
            type="file"
            accept="image/*,.tif,.tiff"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              void upload(e.target.files?.[0] ?? null);
            }}
          />
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-brand-blue" aria-hidden />
          ) : (
            <ImagePlus className="h-8 w-8 text-zinc-500" aria-hidden />
          )}
          <p className="text-center text-sm text-zinc-400">
            {uploading ? 'Subiendo…' : 'Arrastrá acá o elegí un archivo. Se optimiza y se guarda en el servidor (carpeta public/uploads).'}
          </p>
          <label
            htmlFor={id}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Elegir archivo
          </label>
        </div>
      )}

      {value.trim().startsWith('http') || value.trim().startsWith('/') ? (
        <div className="flex flex-col gap-3 rounded-lg border border-zinc-700/80 bg-zinc-900/60 p-3 sm:flex-row sm:items-start">
          <img
            src={value}
            alt=""
            className={`shrink-0 rounded-md border border-white/10 object-cover ${previewBox}`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-xs font-medium text-zinc-400">Vista previa</p>
              <button
                type="button"
                onClick={removeImage}
                disabled={uploading}
                className="rounded-md border border-red-500/45 bg-red-600/15 px-2 py-1 text-[11px] font-semibold text-red-100 transition-colors hover:border-red-400/70 hover:bg-red-600/30 hover:text-white disabled:opacity-50"
              >
                Eliminar
              </button>
            </div>
            <p className="mt-1 break-all font-mono text-[10px] leading-relaxed text-zinc-500">{value}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
