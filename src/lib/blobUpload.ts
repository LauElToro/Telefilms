import { put } from '@vercel/blob';

const IMAGE_MAX_W = 1920;
const WEBP_QUALITY = 82;

export async function uploadPublicBlob(
  pathname: string,
  data: Buffer | Uint8Array,
  contentType: string,
): Promise<{ url: string }> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error('BLOB_READ_WRITE_TOKEN no configurado');
  }
  const body = Buffer.isBuffer(data) ? data : Buffer.from(data);
  const blob = await put(pathname, body, {
    access: 'public',
    token,
    contentType,
    addRandomSuffix: true,
  });
  return { url: blob.url };
}

export async function uploadImageRaw(
  pathnamePrefix: string,
  file: File,
): Promise<{ url: string; mime: string }> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error('BLOB_READ_WRITE_TOKEN no configurado');
  }
  const safeBaseRaw = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
  const safeBase = safeBaseRaw.replace(/\.[a-z0-9]{1,6}$/i, '');
  const lower = file.name.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : '';
  const inferredExt = ext && /^[a-z0-9]{1,6}$/.test(ext) ? `.${ext}` : '';
  const pathname = `${pathnamePrefix}/${safeBase}${inferredExt || ''}`;
  const contentType = file.type || 'application/octet-stream';
  const blob = await put(pathname, file, {
    access: 'public',
    token,
    contentType,
    addRandomSuffix: true,
    multipart: true,
  });
  return { url: blob.url, mime: blob.contentType || contentType };
}

export async function optimizeAndUploadImage(
  pathnamePrefix: string,
  input: Buffer,
  originalName: string,
  originalMime?: string,
): Promise<{ url: string; mime: string }> {
  const safeBaseRaw = originalName.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
  const safeBase = safeBaseRaw.replace(/\.[a-z0-9]{1,6}$/i, '');
  const lower = originalName.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : '';

  try {
    const sharp = (await import('sharp')).default;
    const meta = await sharp(input).metadata();
    const pipeline = sharp(input).rotate();
    const resized =
      meta.width && meta.width > IMAGE_MAX_W
        ? pipeline.resize(IMAGE_MAX_W, null, { withoutEnlargement: true })
        : pipeline;
    const out = await resized.webp({ quality: WEBP_QUALITY, effort: 4 }).toBuffer();
    const { url } = await uploadPublicBlob(
      `${pathnamePrefix}/${safeBase}.webp`,
      out,
      'image/webp',
    );
    return { url, mime: 'image/webp' };
  } catch {
    // TIFF casi nunca se puede usar “tal cual” en web; si no hay optimizador, devolvemos error claro.
    if (ext === 'tif' || ext === 'tiff') {
      throw new Error('tiff_requires_optimizer');
    }
    const inferredMime =
      originalMime?.trim() ||
      (ext === 'png'
        ? 'image/png'
        : ext === 'jpg' || ext === 'jpeg'
          ? 'image/jpeg'
          : ext === 'webp'
            ? 'image/webp'
            : 'application/octet-stream');
    const inferredExt =
      ext && /^[a-z0-9]{1,6}$/.test(ext) ? ext : inferredMime === 'image/jpeg' ? 'jpg' : '';
    const pathname = inferredExt ? `${pathnamePrefix}/${safeBase}.${inferredExt}` : `${pathnamePrefix}/${safeBase}`;
    const { url } = await uploadPublicBlob(pathname, input, inferredMime);
    return { url, mime: inferredMime };
  }
}

export async function uploadVideoRaw(
  pathnamePrefix: string,
  file: File,
): Promise<{ url: string }> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error('BLOB_READ_WRITE_TOKEN no configurado');
  }
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
  const pathname = `${pathnamePrefix}/${safeBase}`;
  const blob = await put(pathname, file, {
    access: 'public',
    token,
    contentType: file.type || 'application/octet-stream',
    multipart: true,
  });
  return { url: blob.url };
}
