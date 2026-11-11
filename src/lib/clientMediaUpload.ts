import { put } from '@vercel/blob/client';
import { blobObjectPath, randomSuffix } from '@/lib/blobMedia';

const MULTIPART_FROM = 4 * 1024 * 1024;

type TokenResponse = {
  clientToken?: string;
  pathname?: string;
  optimize?: boolean;
  error?: string;
  detail?: string;
};

export type MediaUploadProgress = {
  phase: 'upload' | 'optimize';
  loaded: number;
  total: number;
  percentage: number;
};

const IMAGE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  bmp: 'image/bmp',
};

const VIDEO_TYPES: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/x-m4v',
  ogg: 'video/ogg',
};

function extensionOf(name: string): string {
  const lower = name.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : '';
  return /^[a-z0-9]{1,8}$/.test(ext) ? ext : '';
}

function imageContentType(file: File): string {
  if (file.type.startsWith('image/')) return file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  return IMAGE_TYPES[extensionOf(file.name)] ?? '';
}

function videoContentType(file: File): string {
  if (file.type.startsWith('video/')) return file.type;
  return VIDEO_TYPES[extensionOf(file.name)] ?? '';
}

async function clientToken(
  secret: string,
  body: { kind: 'image' | 'video'; prefix: string; filename: string; contentType: string; size: number },
): Promise<{ clientToken: string; pathname: string; optimize: boolean }> {
  const res = await fetch(`/api/admin/${encodeURIComponent(secret)}/upload`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'client-token', ...body }),
  });
  const data = (await res.json().catch(() => ({}))) as TokenResponse;
  if (!res.ok || !data.clientToken || !data.pathname) {
    throw new Error(data.detail || data.error || 'No se pudo preparar la subida');
  }
  return { clientToken: data.clientToken, pathname: data.pathname, optimize: Boolean(data.optimize) };
}

export async function uploadVideoFile(
  secret: string,
  prefix: string,
  file: File,
  onProgress?: (progress: MediaUploadProgress) => void,
): Promise<string> {
  const contentType = videoContentType(file);
  if (!contentType) throw new Error('Elegí un vídeo MP4, WebM o MOV.');
  const ext = contentType === 'video/webm' ? 'webm' : contentType === 'video/quicktime' ? 'mov' : contentType === 'video/ogg' ? 'ogg' : 'mp4';
  const base = file.name.replace(/\.[a-z0-9]{1,8}$/i, '').slice(0, 60) || 'video';
  onProgress?.({ phase: 'upload', loaded: 0, total: file.size, percentage: 0 });
  const issued = await clientToken(secret, {
    kind: 'video',
    prefix,
    filename: `${base}-${randomSuffix()}.${ext}`,
    contentType,
    size: file.size,
  });
  const blob = await put(issued.pathname, file, {
    access: 'public',
    token: issued.clientToken,
    contentType,
    multipart: file.size > MULTIPART_FROM,
    onUploadProgress: ({ loaded, total, percentage }) => {
      onProgress?.({ phase: 'upload', loaded, total, percentage });
    },
  });
  return blob.url;
}

export async function uploadImageFile(
  secret: string,
  prefix: string,
  file: File,
  onProgress?: (progress: MediaUploadProgress) => void,
): Promise<string> {
  const contentType = imageContentType(file);
  if (!contentType) throw new Error('Elegí una imagen JPG, PNG, WebP o TIFF.');
  const ext = extensionOf(file.name) || (contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg');
  const base = file.name.replace(/\.[a-z0-9]{1,8}$/i, '').slice(0, 60) || 'imagen';
  const filename = `${base}-${randomSuffix()}.${ext}`;
  onProgress?.({ phase: 'upload', loaded: 0, total: file.size, percentage: 0 });
  const issued = await clientToken(secret, {
    kind: 'image',
    prefix,
    filename,
    contentType,
    size: file.size,
  });
  const blob = await put(issued.pathname, file, {
    access: 'public',
    token: issued.clientToken,
    contentType,
    multipart: file.size > MULTIPART_FROM,
    onUploadProgress: ({ loaded, total, percentage }) => {
      onProgress?.({ phase: 'upload', loaded, total, percentage });
    },
  });
  if (!issued.optimize) return blob.url;

  onProgress?.({ phase: 'optimize', loaded: file.size, total: file.size, percentage: 100 });

  const res = await fetch(`/api/admin/${encodeURIComponent(secret)}/upload`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'optimize-image', sourceUrl: blob.url, prefix }),
  });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; detail?: string };
  if (!res.ok || !data.url) throw new Error(data.detail || data.error || 'No se pudo optimizar la imagen');
  return data.url;
}
