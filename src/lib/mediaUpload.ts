import { randomBytes } from 'crypto';
import { createWriteStream } from 'fs';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';

const IMAGE_MAX_W = 1920;
const WEBP_QUALITY = 82;

function uploadRoot(): string {
  return path.join(process.cwd(), 'public', 'uploads');
}

function randomSuffix(): string {
  return randomBytes(6).toString('hex');
}

function toPublicUploadUrl(safePrefix: string, filename: string): string {
  const p = [safePrefix.replace(/^\/+|\/+$/g, ''), filename].filter(Boolean).join('/');
  return `/uploads/${p}`.replace(/\/+/g, '/');
}

export async function uploadImageRaw(
  pathnamePrefix: string,
  file: File,
): Promise<{ url: string; mime: string }> {
  const safePrefix = pathnamePrefix.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 64) || 'images';
  const safeBaseRaw = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
  const safeBase = safeBaseRaw.replace(/\.[a-zA-Z0-9]{1,6}$/i, '');
  const lower = file.name.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : '';
  const input = Buffer.from(await file.arrayBuffer());

  try {
    const sharp = (await import('sharp')).default;
    const meta = await sharp(input).metadata();
    const pipelineImg = sharp(input).rotate();
    const resized =
      meta.width && meta.width > IMAGE_MAX_W
        ? pipelineImg.resize(IMAGE_MAX_W, null, { withoutEnlargement: true })
        : pipelineImg;
    const out = await resized.webp({ quality: WEBP_QUALITY, effort: 4 }).toBuffer();
    const name = `${safeBase}-${randomSuffix()}.webp`;
    const dir = path.join(uploadRoot(), safePrefix);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), out);
    return { url: toPublicUploadUrl(safePrefix, name), mime: 'image/webp' };
  } catch {
    if (ext === 'tif' || ext === 'tiff') {
      throw new Error('tiff_requires_optimizer');
    }
    const inferredMime =
      file.type?.trim() ||
      (ext === 'png'
        ? 'image/png'
        : ext === 'jpg' || ext === 'jpeg'
          ? 'image/jpeg'
          : ext === 'webp'
            ? 'image/webp'
            : 'application/octet-stream');
    const inferredExt =
      ext && /^[a-zA-Z0-9]{1,6}$/.test(ext)
        ? `.${ext}`
        : inferredMime === 'image/jpeg'
          ? '.jpg'
          : '';
    const name = inferredExt
      ? `${safeBase}-${randomSuffix()}${inferredExt}`
      : `${safeBase}-${randomSuffix()}`;
    const dir = path.join(uploadRoot(), safePrefix);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), input);
    return { url: toPublicUploadUrl(safePrefix, name), mime: inferredMime };
  }
}

export async function uploadVideoRaw(pathnamePrefix: string, file: File): Promise<{ url: string }> {
  const safePrefix = pathnamePrefix.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 64) || 'videos';
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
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
  const dir = path.join(uploadRoot(), safePrefix);
  await mkdir(dir, { recursive: true });
  const dest = path.join(dir, name);
  const webStream = file.stream();
  const nodeReadable = Readable.fromWeb(webStream as import('stream/web').ReadableStream);
  await pipeline(nodeReadable, createWriteStream(dest));
  return { url: toPublicUploadUrl(safePrefix, name) };
}
