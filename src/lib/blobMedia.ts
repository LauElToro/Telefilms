/** Carpeta única de Vercel Blob para imágenes y vídeos del sitio. */
export const BLOB_MEDIA_ROOT = 'diamontfilms';

/** Por encima de esto el archivo queda como vino: Sharp en el servidor no lo reencoda. */
export const OPTIMIZE_IMAGE_MAX = 25 * 1024 * 1024;

export const VIDEO_MAX_BYTES = 500 * 1024 * 1024;
export const IMAGE_MAX_BYTES = 80 * 1024 * 1024;

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i;

export function randomSuffix(): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Prefijo relativo (`films/img`). No repite la carpeta raíz. */
export function safeMediaPrefix(prefix: string): string {
  const clean = prefix.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/+|\/+$/g, '').slice(0, 64);
  if (!clean || clean === BLOB_MEDIA_ROOT || clean === `${BLOB_MEDIA_ROOT}/_incoming`) return '';
  if (clean.startsWith(`${BLOB_MEDIA_ROOT}/`)) return clean.slice(BLOB_MEDIA_ROOT.length + 1);
  return clean;
}

export function blobObjectPath(prefix: string, filename: string): string {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '').slice(0, 120);
  return [BLOB_MEDIA_ROOT, safeMediaPrefix(prefix), safeName || `archivo-${randomSuffix()}`].filter(Boolean).join('/');
}

export function isBlobStorageUrl(value: string): boolean {
  try {
    return new URL(value).hostname.toLowerCase().endsWith('.public.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

/** Original subido por el navegador, antes de pasarlo a WebP. */
export function isIncomingBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const path = decodeURIComponent(url.pathname);
    return (
      url.protocol === 'https:' &&
      url.hostname.toLowerCase().endsWith('.public.blob.vercel-storage.com') &&
      path.startsWith(`/${BLOB_MEDIA_ROOT}/_incoming/`)
    );
  } catch {
    return false;
  }
}

export function isDirectVideoFileUrl(url: string): boolean {
  const t = url.trim();
  if (!t) return false;
  const path = t.split('#')[0] ?? t;
  return VIDEO_EXT.test(path);
}
