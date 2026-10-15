'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { Film, Loader2, PlayCircle, Trash2 } from 'lucide-react';
import { extractYoutubeVideoId } from '@/lib/youtube';
import { Segmented, cx, ui } from '@/components/admin/ui';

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
  disabled?: boolean;
};

export default function AdminVideoUrlOrUpload({
  secret,
  blobPrefix = 'films/video',
  label = 'Tráiler',
  hint = 'Pegá el enlace de YouTube (watch, youtu.be o shorts) o subí un archivo de vídeo.',
  value,
  onValueChange,
  setMsg,
  disabled,
}: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<SourceMode>('url');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const clearFileInput = () => {
    if (fileRef.current) fileRef.current.value = '';
  };

  const upload = useCallback(
    async (file: File | null) => {
      if (!file) return;
      if (!file.type.startsWith('video/')) {
        setMsg('Elegí un archivo de vídeo.');
        return;
      }
      setMsg(null);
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
        setMsg(e instanceof Error ? e.message : 'Error al subir el vídeo');
      } finally {
        setUploading(false);
      }
    },
    [blobPrefix, onValueChange, secret, setMsg],
  );

  const trimmed = value.trim();
  const ytId = trimmed ? extractYoutubeVideoId(trimmed) : null;
  const isFile = !ytId && (trimmed.startsWith('/') || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(trimmed));

  return (
    <div className={cx('space-y-3', disabled && 'pointer-events-none opacity-60')}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={ui.label}>{label}</p>
          <p className={cx(ui.hint, 'mt-0.5')}>{hint}</p>
        </div>
        {!trimmed ? (
          <Segmented
            size="sm"
            label="Origen del vídeo"
            value={mode}
            onChange={(m) => {
              setMode(m);
              clearFileInput();
            }}
            options={[
              { value: 'url', label: 'YouTube / URL' },
              { value: 'upload', label: 'Subir' },
            ]}
          />
        ) : null}
      </div>

      {mode === 'url' || trimmed ? (
        <div className="relative">
          <PlayCircle className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-adm-subtle" />
          <input
            type="url"
            inputMode="url"
            placeholder="https://www.youtube.com/watch?v=…"
            value={value}
            onChange={(e) => {
              clearFileInput();
              onValueChange(e.target.value);
            }}
            className={cx(ui.input, ui.mono, 'pl-9 pr-10')}
            aria-label="URL del tráiler"
          />
          {trimmed ? (
            <button
              type="button"
              onClick={() => {
                onValueChange('');
                clearFileInput();
              }}
              className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[7px] text-adm-subtle hover:text-adm-danger"
              aria-label="Quitar tráiler"
              title="Quitar tráiler"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cx(
            'flex min-h-[132px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed px-4 py-6 text-center transition-colors',
            dragOver ? 'border-adm-accent bg-adm-accent/8' : 'border-adm-line-strong hover:border-adm-accent/50 hover:bg-adm-raised/50',
            uploading && 'pointer-events-none opacity-70',
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void upload(e.dataTransfer.files?.[0] ?? null);
          }}
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-adm-raised text-adm-accent-fg">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Film className="h-5 w-5" />}
          </span>
          <span className="text-[13px] font-semibold text-adm-fg">
            {uploading ? 'Subiendo vídeo…' : 'Arrastrá un vídeo o hacé clic para elegirlo'}
          </span>
          <span className="text-xs text-adm-muted">MP4 o WebM</span>
        </label>
      )}

      <input
        ref={fileRef}
        id={id}
        type="file"
        accept="video/*"
        className="sr-only"
        disabled={uploading || disabled}
        onChange={(e) => void upload(e.target.files?.[0] ?? null)}
      />

      {ytId ? (
        <div className="overflow-hidden rounded-[14px] border border-adm-line bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}`}
            title="Vista previa del tráiler"
            className="aspect-video w-full"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : isFile ? (
        <video src={trimmed} controls className="aspect-video w-full rounded-[14px] border border-adm-line bg-black" />
      ) : trimmed ? (
        <p className="text-xs text-adm-warn">No se reconoce como enlace de YouTube; se guardará como URL de vídeo.</p>
      ) : null}
    </div>
  );
}
