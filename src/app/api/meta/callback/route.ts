import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionUser } from '@/lib/adminSession';
import { canManageMetaCountry } from '@/lib/meta/access';
import { metaRedirectUri } from '@/lib/meta/config';
import { describeToken, exchangeCode } from '@/lib/meta/graph';
import { storeMetaToken } from '@/lib/meta/service';
import { META_OAUTH_COOKIE, oauthCookieOptions, openOauthState } from '@/lib/meta/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function originOf(redirectUri: string, request: NextRequest): string {
  try {
    return new URL(redirectUri).origin;
  } catch {
    return new URL(metaRedirectUri(request)).origin;
  }
}

function back(
  origin: string,
  adminPath: string,
  params: Record<string, string>,
): NextResponse {
  const target = new URL(`${adminPath}/meta`, origin);
  for (const [key, value] of Object.entries(params)) target.searchParams.set(key, value);
  return NextResponse.redirect(target);
}

export async function GET(req: NextRequest) {
  const jar = await cookies();
  const state = openOauthState(jar.get(META_OAUTH_COOKIE)?.value);
  jar.set(META_OAUTH_COOKIE, '', { ...oauthCookieOptions(), maxAge: 0 });

  if (!state || state.nonce !== req.nextUrl.searchParams.get('state')) {
    return new NextResponse('La conexión con Meta venció. Volvé al panel y pulsá Conectar de nuevo.', {
      status: 400,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  const origin = originOf(state.redirectUri, req);
  const fail = (message: string) =>
    back(origin, state.adminPath, { country: state.country, meta_error: message.slice(0, 240) });

  const oauthError = req.nextUrl.searchParams.get('error_message') || req.nextUrl.searchParams.get('error');
  if (oauthError) return fail(oauthError);

  const code = req.nextUrl.searchParams.get('code');
  if (!code) return fail('Meta no devolvió el código.');

  const user = await getAdminSessionUser();
  if (!user || user.id !== state.userId || !canManageMetaCountry(user, state.country)) {
    return fail('La sesión del panel venció. Entrá de nuevo y conectá.');
  }

  try {
    const short = await exchangeCode(code, state.redirectUri);
    const info = await describeToken(short);
    await storeMetaToken({
      country: state.country,
      userId: user.id,
      token: info.token,
      expiresAt: info.expiresAt,
      tokenType: info.tokenType,
      scopes: info.scopes,
    });
    return back(origin, state.adminPath, { country: state.country, connected: '1' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo conectar Meta.';
    return fail(message);
  }
}
