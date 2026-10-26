import { createFolder, del, put } from '@vercel/blob';
import { BLOB_MEDIA_ROOT, blobObjectPath, isIncomingBlobUrl, randomSuffix } from '@/lib/blobMedia';

const IMAGE_MAX_W = 2560;
const WEBP_QUALITY = 90;

function blobToken(): string {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim() ?? '';
  if (!token) {
    throw new Error('Falta BLOB_READ_WRITE_TOKEN. Las imágenes y los vídeos se guardan en Vercel Blob.');
  }
  return token;
}

let folderReady: Promise<void> | null = null;

function ensureMediaFolder(): Promise<void> {
  if (!folderReady) {
    const token = blobToken();
    folderReady = createFolder(`${BLOB_MEDIA_ROOT}/`, { access: 'public', token })
      .then(() => undefined)
      .catch(() => undefined);
  }
  return folderReady;
}

async function storeFile(prefix: string, filename: string, body: Buffer, contentType: string): Promise<string> {
  const token = blobToken();
  await ensureMediaFolder();
  const blob = await put(blobObjectPath(prefix, filename), body, {
    access: 'public',
    contentType,
    token,
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return blob.url;
}

export async function uploadImageRaw(
  pathnamePrefix: string,
  file: File,
): Promise<{ url: string; mime: string }> {
  const safeBaseRaw = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
  const safeBase = safeBaseRaw.replace(/\.[a-zA-Z0-9]{1,6}$/i, '') || 'imagen';
  const lower = file.name.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : '';
  const input = Buffer.from(await file.arrayBuffer());

  let body: Buffer = input;
  let name = `${safeBase}-${randomSuffix()}`;
  let mime = file.type?.trim() || 'application/octet-stream';

  try {
    const sharp = (await import('sharp')).default;
    const meta = await sharp(input).metadata();
    const pipelineImg = sharp(input).rotate();
    const resized =
      meta.width && meta.width > IMAGE_MAX_W
        ? pipelineImg.resize(IMAGE_MAX_W, null, { withoutEnlargement: true })
        : pipelineImg;
    body = await resized.webp({ quality: WEBP_QUALITY, effort: 4 }).toBuffer();
    name = `${safeBase}-${randomSuffix()}.webp`;
    mime = 'image/webp';
  } catch {
    if (ext === 'tif' || ext === 'tiff') {
      throw new Error('El TIFF no se pudo convertir. Probá con JPG o PNG.');
    }
    const inferredExt =
      ext && /^[a-zA-Z0-9]{1,6}$/.test(ext)
        ? `.${ext}`
        : mime === 'image/jpeg' || ext === 'jpg' || ext === 'jpeg'
          ? '.jpg'
          : '';
    name = inferredExt ? `${safeBase}-${randomSuffix()}${inferredExt}` : name;
    if (!file.type?.trim()) {
      mime =
        ext === 'png'
          ? 'image/png'
          : ext === 'jpg' || ext === 'jpeg'
            ? 'image/jpeg'
            : ext === 'webp'
              ? 'image/webp'
              : mime;
    }
  }

  const url = await storeFile(pathnamePrefix, name, body, mime);
  return { url, mime };
}

export async function optimizeIncomingImage(sourceUrl: string, prefix: string): Promise<{ url: string; mime: string }> {
  if (!isIncomingBlobUrl(sourceUrl)) throw new Error('La imagen de origen no es válida.');
  const token = blobToken();
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error('No se pudo leer la imagen subida.');
  const filename = decodeURIComponent(new URL(sourceUrl).pathname.split('/').pop() || 'imagen');
  const type = res.headers.get('content-type') || 'application/octet-stream';
  const bytes = Buffer.from(await res.arrayBuffer());
  const file = new File([bytes], filename, { type });
  try {
    return await uploadImageRaw(prefix, file);
  } finally {
    await del(sourceUrl, { token }).catch(() => undefined);
  }
}

export async function uploadVideoRaw(pathnamePrefix: string, file: File): Promise<{ url: string }> {
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/\.[a-zA-Z0-9]{1,8}$/i, '').slice(0, 80) || 'video';
  const lower = file.name.toLowerCase();
  const extFromName = lower.includes('.') ? lower.split('.').pop() ?? '' : '';
  const ext =
    extFromName && /^[a-zA-Z0-9]{1,8}$/.test(extFromName)
      ? `.${extFromName}`
      : file.type === 'video/quicktime'
        ? '.mov'
        : file.type === 'video/webm'
          ? '.webm'
          : '.mp4';
  const name = `${safeBase}-${randomSuffix()}${ext}`;
  const token = blobToken();
  await ensureMediaFolder();
  const blob = await put(blobObjectPath(pathnamePrefix, name), file, {
    access: 'public',
    contentType: file.type || 'video/mp4',
    token,
    addRandomSuffix: false,
    allowOverwrite: true,
    multipart: file.size > 4 * 1024 * 1024,
  });
  return { url: blob.url };
}
