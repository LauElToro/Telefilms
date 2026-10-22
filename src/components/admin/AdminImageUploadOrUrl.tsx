'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { Segmented, cx, ui } from '@/components/admin/ui';

type SourceMode = 'url' | 'upload';

type IdealKind = 'poster' | 'banner' | 'press' | 'actor';

type Props = {
  secret: string;
  /** Carpeta bajo `/uploads/…`, ej. `films/img` o `press/img`. */
  blobPrefix: string;
  label: string;
  hint?: string;
  idealKind?: IdealKind;
  value: string;
  onValueChange: (url: string) => void;
  setMsg: (m: string | null) => void;
  previewAspect?: 'poster' | 'wide';
  disabled?: boolean;
  required?: boolean;
};

const IDEAL: Record<IdealKind, { short: string; rows: [string, string][] }> = {
  poster: {
    short: 'Ideal 1000×1500 px (2:3)',
    rows: [
      ['Principal (2:3)', '1000×1500 px · mínimo 600×900 px'],
      ['Alta calidad', '2000×3000 px para pantallas retina'],
      ['Otras opciones 2:3', '1200×1800 px / 1600×2400 px'],
    ],
  },
  banner: {
    short: 'Ideal 1920×1080 px (16:9)',
    rows: [
      ['Hero desktop (16:9)', '1920×1080 px · mínimo 1280×720 px'],
      ['Ultra-wide (21:9)', '2560×1080 px · mínimo 1920×823 px'],
      ['Banner tarjeta (3:1)', '1500×500 px o 1800×600 px'],
    ],
  },
  actor: {
    short: 'Ideal 600×600 px (cuadrada)',
    rows: [
      ['Retrato (1:1)', '600×600 px · mínimo 300×300 px'],
      ['Encuadre', 'Cara centrada: en el sitio se muestra en un círculo'],
    ],
  },
  press: {
    short: 'Ideal 1600×900 px',
    rows: [
      ['Horizontal', '1600×900 px · mínimo 1200×675 px'],
      ['Vertical', '1350×1800 px · mínimo 900×1200 px'],
      ['Cuadrada', '1200×1200 px'],
    ],
  },
};

function isPreviewable(v: string) {
  const t = v.trim();
  return t.startsWith('http') || t.startsWith('/');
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
  disabled,
  required,
}: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<SourceMode>(() => (value.trim() ? 'url' : 'upload'));
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  /** Mientras se escribe la URL a mano, el campo no se reemplaza por la vista previa. */
  const [typingUrl, setTypingUrl] = useState(false);

  const clearFileInput = () => {
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeImage = () => {
    if (!window.confirm('¿Quitar esta imagen?')) return;
    setMsg(null);
    onValueChange('');
    clearFileInput();
  };

  const changeMode = (next: SourceMode) => {
    setMode(next);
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
        setMsg(e instanceof Error ? e.message : 'Error al subir la imagen');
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
      void upload(e.dataTransfer.files?.[0] ?? null);
    },
    [upload],
  );

  const ideal = idealKind ? IDEAL[idealKind] : null;
  const hasImage = isPreviewable(value) && !typingUrl;
  const previewBox = previewAspect === 'wide' ? 'aspect-video w-full' : 'aspect-[2/3] w-full max-w-[180px]';

  return (
    <div className={cx('space-y-3', disabled && 'pointer-events-none opacity-60')}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            <span className={ui.label}>{label}</span>
            {required ? (
              <span className="rounded-full bg-adm-accent/12 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-adm-accent-fg">
                obligatorio
              </span>
            ) : null}
          </p>
          {hint || ideal ? (
            <p className={cx(ui.hint, 'mt-0.5')}>
              {[hint, ideal?.short].filter(Boolean).join(' · ')}
            </p>
          ) : null}
        </div>
        {!hasImage ? (
          <Segmented
            size="sm"
            label={`Origen de imagen: ${label}`}
            value={mode}
            onChange={changeMode}
            options={[
              { value: 'upload', label: 'Subir' },
              { value: 'url', label: 'URL' },
            ]}
          />
        ) : null}
      </div>

      {hasImage ? (
        <div className="group relative overflow-hidden rounded-[14px] border border-adm-line bg-adm-raised">
          <div className={cx('mx-auto', previewAspect === 'wide' ? '' : 'flex justify-center p-3')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className={cx('object-cover', previewBox, previewAspect === 'wide' ? '' : 'rounded-[10px]')} />
          </div>
          <div className="flex items-center gap-2 border-t border-adm-line bg-adm-card/90 px-3 py-2">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-adm-subtle" aria-hidden />
            <p className="min-w-0 flex-1 truncate font-mono text-[11px] text-adm-subtle" title={value}>
              {value}
            </p>
            <label htmlFor={id} className={cx(ui.btnGhost, ui.btnSm, 'cursor-pointer')}>
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              Reemplazar
            </label>
            <button type="button" onClick={removeImage} disabled={uploading} className={cx(ui.btnGhost, ui.btnSm, 'hover:text-adm-danger')}>
              <Trash2 className="h-3.5 w-3.5" />
              Quitar
            </button>
          </div>
        </div>
      ) : mode === 'url' ? (
        <input
          id={`${id}-url`}
          type="url"
          inputMode="url"
          placeholder="https://…"
          value={value}
          onChange={(e) => {
            clearFileInput();
            setTypingUrl(true);
            onValueChange(e.target.value);
          }}
          onBlur={() => setTypingUrl(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setTypingUrl(false);
            }
          }}
          className={cx(ui.input, ui.mono)}
          aria-label={`URL de ${label}`}
        />
      ) : (
        <label
          htmlFor={id}
          className={cx(
            'flex min-h-[148px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed px-4 py-6 text-center transition-colors',
            dragOver ? 'border-adm-accent bg-adm-accent/8' : 'border-adm-line-strong hover:border-adm-accent/50 hover:bg-adm-raised/50',
            uploading && 'pointer-events-none opacity-70',
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-adm-raised text-adm-accent-fg">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          </span>
          <span className="text-[13px] font-semibold text-adm-fg">
            {uploading ? 'Subiendo y optimizando…' : 'Arrastrá una imagen o hacé clic para elegirla'}
          </span>
          <span className="text-xs text-adm-muted">JPG, PNG, WebP o TIFF · se convierte a WebP</span>
        </label>
      )}

      <input
        ref={fileRef}
        id={id}
        type="file"
        accept="image/*,.tif,.tiff"
        className="sr-only"
        disabled={uploading || disabled}
        onChange={(e) => void upload(e.target.files?.[0] ?? null)}
      />

      {ideal ? (
        <details className="group text-xs text-adm-muted">
          <summary className="cursor-pointer select-none text-adm-subtle hover:text-adm-fg">Ver tamaños recomendados</summary>
          <ul className="mt-2 space-y-1 rounded-[10px] border border-adm-line bg-adm-raised/50 p-3">
            {ideal.rows.map(([k, v]) => (
              <li key={k}>
                <span className="font-semibold text-adm-fg">{k}</span>: {v}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
