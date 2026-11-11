'use client';

import { Loader2 } from 'lucide-react';
import type { MediaUploadProgress } from '@/lib/clientMediaUpload';

type Props = {
  kind: 'image' | 'video';
  fileName: string;
  progress: MediaUploadProgress;
};

export default function AdminUploadProgress({ kind, fileName, progress }: Props) {
  const optimizing = progress.phase === 'optimize';
  const percent = Math.min(100, Math.max(0, Math.round(progress.percentage)));
  const title = optimizing ? 'Optimizando imagen…' : kind === 'video' ? 'Subiendo vídeo…' : 'Subiendo imagen…';

  return (
    <div
      className="flex min-h-[148px] w-full flex-col items-center justify-center gap-3 px-4 py-6 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-adm-raised text-adm-accent-fg">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      </span>
      <div className="w-full max-w-xs space-y-2">
        <p className="text-[13px] font-semibold text-adm-fg">{title}</p>
        <p className="truncate text-xs text-adm-subtle" title={fileName}>
          {fileName}
        </p>
        <div className="h-1.5 overflow-hidden rounded-full bg-adm-line" aria-hidden>
          {optimizing ? (
            <div className="h-full w-full animate-pulse bg-adm-accent" />
          ) : (
            <div className="h-full rounded-full bg-adm-accent transition-[width] duration-200" style={{ width: `${Math.max(percent, 2)}%` }} />
          )}
        </div>
        <p className="text-xs tabular-nums text-adm-muted">{optimizing ? 'Convirtiendo a WebP' : `${percent}%`}</p>
        <p className="text-xs leading-relaxed text-adm-muted">Los archivos grandes pueden tardar. No cierres esta página.</p>
      </div>
    </div>
  );
}
