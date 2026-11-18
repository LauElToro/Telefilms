import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminApiGuard';
import { safeAdminPath } from '@/lib/meta/access';
import { GRAPH_VERSION, META_SCOPES, metaAppId, metaConfigured, metaLoginConfigId, metaRedirectUri } from '@/lib/meta/config';
import { MetaGraphError } from '@/lib/meta/graph';
import { assertMetaCountry } from '@/lib/meta/service';
import { META_OAUTH_COOKIE, newOauthNonce, oauthCookieOptions, sealOauthState } from '@/lib/meta/state';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ secret: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  const { secret } = await ctx.params;
  const auth = await requireAdminApi(secret);
  if (auth.denied) return auth.denied;
  if (!metaConfigured()) {
    return NextResponse.json({ error: 'Falta META_APP_SECRET en el servidor.' }, { status: 400 });
  }
  const adminPath = safeAdminPath(secret);
  if (!adminPath) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  let body: { country?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  try {
    const country = assertMetaCountry(auth.user, String(body.country ?? ''));
    const redirectUri = metaRedirectUri(req);
    const nonce = newOauthNonce();
    const sealed = sealOauthState({
      nonce,
      country,
      userId: auth.user.id,
      adminPath,
      redirectUri,
      exp: Math.floor(Date.now() / 1000) + 60 * 10,
    });
    const jar = await cookies();
    jar.set(META_OAUTH_COOKIE, sealed, oauthCookieOptions());

    const params = new URLSearchParams({
      client_id: metaAppId(),
      redirect_uri: redirectUri,
      state: nonce,
      response_type: 'code',
    });
    const configId = metaLoginConfigId();
    if (configId) {
      params.set('config_id', configId);
      params.set('override_default_response_type', 'true');
    } else {
      params.set('scope', META_SCOPES.join(','));
    }
    return NextResponse.json({
      url: `https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth?${params.toString()}`,
    });
  } catch (error) {
    const message = error instanceof MetaGraphError || error instanceof Error ? error.message : 'No se pudo iniciar Meta.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
