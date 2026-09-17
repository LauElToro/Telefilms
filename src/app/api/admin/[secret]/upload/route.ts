import { NextRequest, NextResponse } from 'next/server';
import { assertAdminApi } from '@/lib/adminApiGuard';
import { purgeAfterMediaOrCatalogUpdate } from '@/lib/cloudflarePurge';
import { uploadImageRaw, uploadVideoRaw } from '@/lib/mediaUpload';

export const runtime = 'nodejs';
export const maxDuration = 300;

/** Subida de medios al disco local (`public/uploads`, servido como `/uploads/…`). */
export async function POST(req: NextRequest, ctx: { params: Promise<{ secret: string }> }) {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'invalid_form' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'missing_file' }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: 'empty_file' }, { status: 400 });
  }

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
    // Mantener `error` como string para compatibilidad, pero también exponer `detail`
    // para depurar fallas en entornos serverless (Netlify/Vercel/etc).
    return NextResponse.json({ error: 'upload_failed', detail }, { status: 500 });
  }
}
