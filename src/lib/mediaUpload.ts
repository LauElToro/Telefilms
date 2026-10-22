import { put } from '@vercel/blob';
import { randomBytes } from 'crypto';
import { createWriteStream } from 'fs';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';

const IMAGE_MAX_W = 2560;
const WEBP_QUALITY = 90;

function uploadRoot(): string {
  return path.join(process.cwd(), 'public', 'uploads');
}

function randomSuffix(): string {
  return randomBytes(6).toString('hex');
}

function blobToken(): string {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() ?? '';
}

function isServerless(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.NETLIFY_LOCAL ||
      process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT,
  );
}

function objectPath(safePrefix: string, filename: string): string {
  return ['uploads', safePrefix.replace(/^\/+|\/+$/g, ''), filename].filter(Boolean).join('/');
}

function toPublicUploadUrl(safePrefix: string, filename: string): string {
  return `/${objectPath(safePrefix, filename)}`.replace(/\/+/g, '/');
}

async function storeFile(
  safePrefix: string,
  filename: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  const token = blobToken();
  const pathname = objectPath(safePrefix, filename);
  if (token) {
    const blob = await put(pathname, body, {
      access: 'public',
      contentType,
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return blob.url;
  }
  if (isServerless()) {
    throw new Error('No se puede guardar el archivo en este servidor. Falta BLOB_READ_WRITE_TOKEN.');
  }
  const dir = path.join(uploadRoot(), safePrefix);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), body);
  return toPublicUploadUrl(safePrefix, filename);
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
      throw new Error('tiff_requires_optimizer');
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

  const url = await storeFile(safePrefix, name, body, mime);
  return { url, mime };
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
  const token = blobToken();
  if (token) {
    const blob = await put(objectPath(safePrefix, name), file, {
      access: 'public',
      contentType: file.type || 'video/mp4',
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      multipart: file.size > 4 * 1024 * 1024,
    });
    return { url: blob.url };
  }
  if (isServerless()) {
    throw new Error('No se puede guardar el archivo en este servidor. Falta BLOB_READ_WRITE_TOKEN.');
  }
  const dir = path.join(uploadRoot(), safePrefix);
  await mkdir(dir, { recursive: true });
  const dest = path.join(dir, name);
  const webStream = file.stream();
  const nodeReadable = Readable.fromWeb(webStream as import('stream/web').ReadableStream);
  await pipeline(nodeReadable, createWriteStream(dest));
  return { url: toPublicUploadUrl(safePrefix, name) };
}
