import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import {
  BLOB_MEDIA_ROOT,
  IMAGE_MAX_BYTES,
  OPTIMIZE_IMAGE_MAX,
  VIDEO_MAX_BYTES,
  blobObjectPath,
} from '@/lib/blobMedia';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { optimizeIncomingImage, uploadImageRaw, uploadVideoRaw } from '@/lib/mediaUpload';

export const runtime = 'nodejs';
export const maxDuration = 300;

const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/tiff',
  'image/bmp',
]);

const VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg', 'video/x-m4v']);

type TokenBody = {
  action?: string;
  kind?: string;
  prefix?: string;
  filename?: string;
  contentType?: string;
  size?: number;
  sourceUrl?: string;
};

function fail(detail: string, status = 400) {
  return NextResponse.json({ error: 'upload_failed', detail }, { status });
}

async function issueClientToken(body: TokenBody) {
  const kind = body.kind === 'video' ? 'video' : body.kind === 'image' ? 'image' : '';
  if (!kind) return fail('Tipo de archivo no admitido.');
  const size = Number(body.size);
  const contentType = String(body.contentType ?? '').toLowerCase();
  const filename = String(body.filename ?? '');
  const prefix = String(body.prefix ?? '');
  if (!Number.isFinite(size) || size <= 0) return fail('El archivo está vacío.');

  const isVideo = kind === 'video';
  if (isVideo) {
    if (!VIDEO_TYPES.has(contentType)) return fail('Elegí un vídeo MP4, WebM o MOV.');
    if (size > VIDEO_MAX_BYTES) return fail('El vídeo supera el máximo de 500 MB.');
  } else {
    if (!IMAGE_TYPES.has(contentType)) return fail('Elegí una imagen JPG, PNG, WebP o TIFF.');
    if (size > IMAGE_MAX_BYTES) return fail('La imagen supera el máximo de 80 MB.');
  }

  const optimize = !isVideo && size <= OPTIMIZE_IMAGE_MAX;
  const pathname = blobObjectPath(optimize ? '_incoming' : prefix || (isVideo ? 'videos' : 'images'), filename);
  if (!pathname.startsWith(`${BLOB_MEDIA_ROOT}/`) || pathname.includes('..')) {
    return fail('Ruta de almacenamiento no válida.');
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) return fail('Falta BLOB_READ_WRITE_TOKEN.', 500);

  const clientToken = await generateClientTokenFromReadWriteToken({
    token,
    pathname,
    allowedContentTypes: [contentType],
    maximumSizeInBytes: isVideo ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES,
    addRandomSuffix: false,
    allowOverwrite: false,
    validUntil: Date.now() + 15 * 60 * 1000,
  });

  return NextResponse.json({ clientToken, pathname, optimize });
}

/** Subida de medios a Vercel Blob, carpeta `diamontfilms/`. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ secret: string }> }) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const contentType = req.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    let body: TokenBody;
    try {
      body = (await req.json()) as TokenBody;
    } catch {
      return fail('invalid_form');
    }
    try {
      if (body.action === 'client-token') return await issueClientToken(body);
      if (body.action === 'optimize-image') {
        const prefix = String(body.prefix ?? 'images');
        const { url, mime } = await optimizeIncomingImage(String(body.sourceUrl ?? ''), prefix);
        await purgeAfterMediaOrCatalogUpdate({ mediaPathsOrUrls: [url] });
        return NextResponse.json({ url, kind: 'image', mime });
      }
      return fail('Acción de subida no reconocida.');
    } catch (e) {
      const detail = e instanceof Error ? e.message : 'upload_failed';
      return fail(detail, 500);
    }
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail('invalid_form');
  }

  const file = form.get('file');
  if (!(file instanceof File)) return fail('missing_file');
  if (file.size === 0) return fail('empty_file');

  const kind = String(form.get('kind') ?? 'image');
  const prefix = String(form.get('prefix') ?? 'uploads').replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 64);

  try {
    if (kind === 'video') {
      const { url } = await uploadVideoRaw(prefix || 'videos', file);
      await purgeAfterMediaOrCatalogUpdate({ mediaPathsOrUrls: [url] });
      return NextResponse.json({ url, kind: 'video' });
    }

    const { url, mime } = await uploadImageRaw(prefix || 'images', file);
    await purgeAfterMediaOrCatalogUpdate({ mediaPathsOrUrls: [url] });
    return NextResponse.json({ url, kind: 'image', mime });
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'upload_failed';
    return fail(detail, 500);
  }
}
