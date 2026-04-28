import { NextResponse } from 'next/server';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { assertAdminApi } from '@/lib/adminApiGuard';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(
  request: Request,
  ctx: { params: Promise<{ secret: string }> },
): Promise<NextResponse> {
  const { secret } = await ctx.params;
  const denied = await assertAdminApi(secret);
  if (denied) return denied;

  const body = (await request.json()) as HandleUploadBody;
  const prefixRaw = new URL(request.url).searchParams.get('prefix') ?? 'images';
  const prefix = prefixRaw.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 64) || 'images';

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const safeName = String(pathname ?? 'image').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
        return {
          pathname: `${prefix}/${safeName}`,
          access: 'public' as const,
          addRandomSuffix: true,
          allowedContentTypes: [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
            'image/avif',
            'image/gif',
            'image/tiff',
            'video/mp4',
            'video/quicktime',
            'video/webm',
          ],
          tokenPayload: JSON.stringify({ v: 1 }),
        };
      },
      onUploadCompleted: async () => {
        // No-op: el admin ya guarda la URL que devuelve el cliente.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message ?? 'upload_token_failed' },
      { status: 400 },
    );
  }
}

