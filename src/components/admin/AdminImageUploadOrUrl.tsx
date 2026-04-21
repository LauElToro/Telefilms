'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2 } from 'lucide-react';

type Props = {
  secret: string;
  /** Prefijo en Blob, ej. `films/img` o `press/img`. */
  blobPrefix: string;
  label: string;
  /** Texto bajo el título del bloque. */
  hint?: string;
  value: string;
  onValueChange: (url: string) => void;
  setMsg: (m: string | null) => void;
  /** Relación de aspecto aproximada de la vista previa. */
  previewAspect?: 'poster' | 'wide';
};

export default function AdminImageUploadOrUrl({
  secret,
  blobPrefix,
  label,
  hint,
  value,
  onValueChange,
  setMsg,
  previewAspect = 'poster',
}: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const upload = useCallback(
    async (file: File | null) => {
      if (!file || !file.type.startsWith('image/')) {
        if (file) setMsg('Elegí un archivo de imagen (JPG, PNG, WebP…).');
        return;
      }
      setMsg(null);
      setUploading(true);
      const fd = new FormData();
      fd.set('file', file);
      fd.set('kind', 'image');
      fd.set('prefix', blobPrefix);
      try {
        const res = await fetch(`/api/admin/${secret}/upload`, {
          method: 'POST',
          credentials: 'include',
          body: fd,
        });
        const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        if (!res.ok) {
          setMsg(j.error ?? 'Error al subir la imagen');
          return;
        }
        if (j.url) onValueChange(j.url);
        if (fileRef.current) fileRef.current.value = '';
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

  const dropZoneClass = [
    'relative flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-6 transition-colors',
    dragOver ? 'border-brand-blue bg-brand-blue/10' : 'border-zinc-600 bg-zinc-900/50',
    uploading ? 'pointer-events-none opacity-70' : '',
  ].join(' ');

  const previewBox =
    previewAspect === 'wide'
      ? 'aspect-video max-h-36 w-full max-w-md'
      : 'aspect-[2/3] max-h-44 w-28 sm:w-36';

  return (
    <div className="block space-y-3 sm:col-span-2">
      <div>
        <span className="text-sm text-zinc-300">{label}</span>
        {hint ? <p className="mt-0.5 text-xs text-zinc-500">{hint}</p> : null}
      </div>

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
          accept="image/*"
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
          {uploading
            ? 'Subiendo…'
            : 'Arrastrá una imagen acá o tocá el botón para elegir archivo.'}
        </p>
        <label
          htmlFor={id}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Elegir imagen
        </label>
      </div>

      {value.trim().startsWith('http') ? (
        <div className="flex items-start gap-4 rounded-lg border border-zinc-700 bg-zinc-950/80 p-3">
          <img
            src={value}
            alt=""
            className={`rounded-md border border-white/10 object-cover ${previewBox}`}
          />
          <p className="min-w-0 flex-1 break-all font-mono text-[10px] leading-relaxed text-zinc-500">
            {value}
          </p>
        </div>
      ) : null}

      <div>
        <label htmlFor={`${id}-url`} className="flex items-center gap-2 text-xs text-zinc-500">
          <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>O pegá una URL (opcional, si la imagen ya está alojada fuera)</span>
        </label>
        <input
          id={`${id}-url`}
          type="url"
          inputMode="url"
          placeholder="https://…"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
        />
      </div>
    </div>
  );
}
