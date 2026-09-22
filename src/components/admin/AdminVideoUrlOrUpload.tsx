'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { Link2, Loader2, Upload, Video } from 'lucide-react';

type SourceMode = 'url' | 'upload';

type Props = {
  secret: string;
  /** Carpeta bajo `/uploads/…`. Por defecto `films/video`. */
  blobPrefix?: string;
  label?: string;
  hint?: string;
  value: string;
  onValueChange: (url: string) => void;
  setMsg: (m: string | null) => void;
};

export default function AdminVideoUrlOrUpload({
  secret,
  blobPrefix = 'films/video',
  label = 'Tráiler / vídeo',
  hint = 'URL de YouTube (watch o youtu.be) o enlace a un vídeo ya alojado; o subí un archivo (se guarda en el servidor).',
  value,
  onValueChange,
  setMsg,
}: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<SourceMode>(() => (value.trim() ? 'url' : 'upload'));
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const clearFileInput = () => {
    if (fileRef.current) fileRef.current.value = '';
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
      if (!file) return;
      if (!file.type.startsWith('video/')) {
        setMsg('Elegí un archivo de vídeo.');
        return;
      }
      setMsg(null);
      onValueChange('');
      setUploading(true);
      try {
        const form = new FormData();
        form.append('file', file);
        form.append('kind', 'video');
        form.append('prefix', blobPrefix);
        const res = await fetch(`/api/admin/${encodeURIComponent(secret)}/upload`, {
          method: 'POST',
          body: form,
          credentials: 'include',
        });
        const data = (await res.json()) as { url?: string; error?: string; detail?: string };
        if (!res.ok) {
          throw new Error(data.detail || data.error || 'Error al subir el vídeo');
        }
        if (data.url) onValueChange(data.url);
        clearFileInput();
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Error al subir el vídeo';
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
    'relative flex min-h-[120px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-5 transition-colors',
    dragOver ? 'border-brand-blue bg-brand-blue/10' : 'border-zinc-600 bg-zinc-900/50',
    uploading ? 'pointer-events-none opacity-70' : '',
  ].join(' ');

  const tabBase =
    'flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors';
  const tabOn = 'bg-zinc-800 text-white shadow-sm';
  const tabOff = 'text-zinc-500 hover:text-zinc-300';

  return (
    <div className="block space-y-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 sm:col-span-2">
      <div>
        <span className="text-sm font-medium text-zinc-200">{label}</span>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">{hint}</p>
      </div>

      <div
        className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 p-1"
        role="tablist"
        aria-label="Origen del vídeo"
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
        Un solo origen: al subir archivo se borra la URL anterior; al cambiar la URL se limpia el archivo
        seleccionado.
      </p>

      {mode === 'url' ? (
        <div className="space-y-2">
          <label htmlFor={`${id}-vurl`} className="text-xs font-medium text-zinc-400">
            URL (YouTube o vídeo)
          </label>
          <input
            id={`${id}-vurl`}
            type="url"
            inputMode="url"
            placeholder="https://www.youtube.com/watch?v=… o https://…"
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
            accept="video/*"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => void upload(e.target.files?.[0] ?? null)}
          />
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-brand-blue" aria-hidden />
          ) : (
            <Video className="h-8 w-8 text-zinc-500" aria-hidden />
          )}
          <p className="text-center text-sm text-zinc-400">
            {uploading ? 'Subiendo…' : 'Arrastrá un vídeo o elegí archivo desde tu equipo.'}
          </p>
          <label
            htmlFor={id}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Elegir vídeo
          </label>
        </div>
      )}

      {value.trim().startsWith('http') || value.trim().startsWith('/') ? (
        <div className="space-y-2">
          <p className="break-all rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 font-mono text-[10px] text-zinc-500">
            {value}
          </p>
          <button
            type="button"
            onClick={() => {
              onValueChange('');
              clearFileInput();
            }}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
          >
            Quitar vídeo
          </button>
        </div>
      ) : null}
    </div>
  );
}
