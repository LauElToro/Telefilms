import { GRAPH_VERSION, metaAppId, metaAppSecret } from '@/lib/meta/config';

export class MetaGraphError extends Error {
  constructor(message: string) {
    super(sanitize(message));
    this.name = 'MetaGraphError';
  }
}

function sanitize(message: string): string {
  return message
    .replace(/(access_token|fb_exchange_token|client_secret|code)=[^&\s]+/gi, '$1=***')
    .slice(0, 400);
}

type GraphErrorBody = { error?: { message?: string; code?: number } };

async function readBody(res: Response): Promise<Record<string, unknown>> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function throwIfError(res: Response, json: Record<string, unknown>) {
  const err = (json as GraphErrorBody).error;
  if (!res.ok || err) {
    throw new MetaGraphError(err?.message || `Meta respondió ${res.status}`);
  }
}

function graphUrl(path: string, params: Record<string, string> = {}): URL {
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${path.replace(/^\//, '')}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url;
}

export async function graphGet<T = Record<string, unknown>>(
  token: string,
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = graphUrl(path, params);
  url.searchParams.set('access_token', token);
  const res = await fetch(url, { cache: 'no-store' });
  const json = await readBody(res);
  throwIfError(res, json);
  return json as T;
}

export async function graphPost<T = Record<string, unknown>>(
  token: string,
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(graphUrl(path).toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, access_token: token }),
    cache: 'no-store',
  });
  const json = await readBody(res);
  throwIfError(res, json);
  return json as T;
}

export async function graphDelete(token: string, path: string): Promise<void> {
  const url = graphUrl(path);
  url.searchParams.set('access_token', token);
  const res = await fetch(url, { method: 'DELETE', cache: 'no-store' });
  const json = await readBody(res);
  throwIfError(res, json);
}

type Page<T> = { data?: T[]; paging?: { next?: string; cursors?: { after?: string } } };

export async function graphAll<T>(token: string, path: string, fields: string): Promise<T[]> {
  const out: T[] = [];
  let after = '';
  for (let i = 0; i < 20; i++) {
    const page = await graphGet<Page<T>>(token, path, {
      fields,
      limit: '100',
      ...(after ? { after } : {}),
    });
    out.push(...(page.data ?? []));
    const next = page.paging?.cursors?.after;
    if (!page.paging?.next || !next || next === after) break;
    after = next;
  }
  return out;
}

export type TokenInfo = {
  token: string;
  expiresAt: Date | null;
  tokenType: string;
  scopes: string;
};

async function graphPublicGet<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(graphUrl(path, params), { cache: 'no-store' });
  const json = await readBody(res);
  throwIfError(res, json);
  return json as T;
}

export async function exchangeCode(code: string, redirectUri: string): Promise<string> {
  const data = await graphPublicGet<{ access_token?: string }>('oauth/access_token', {
    client_id: metaAppId(),
    client_secret: metaAppSecret(),
    redirect_uri: redirectUri,
    code,
  });
  if (!data.access_token) throw new MetaGraphError('Meta no devolvió un token.');
  return data.access_token;
}

export async function describeToken(token: string): Promise<TokenInfo> {
  let current = token;
  let expiresAt: Date | null = null;
  let tokenType = 'user';
  try {
    const long = await graphPublicGet<{ access_token?: string; expires_in?: number }>('oauth/access_token', {
      grant_type: 'fb_exchange_token',
      client_id: metaAppId(),
      client_secret: metaAppSecret(),
      fb_exchange_token: token,
    });
    if (long.access_token) current = long.access_token;
    if (long.expires_in && long.expires_in > 0) {
      expiresAt = new Date(Date.now() + long.expires_in * 1000);
    }
  } catch {
    // El token de system user de Login for Business no siempre se puede canjear.
  }

  try {
    const debug = await graphGet<{
      data?: { expires_at?: number; scopes?: string[]; type?: string; is_valid?: boolean };
    }>(metaAppId() + '|' + metaAppSecret(), 'debug_token', { input_token: current });
    const info = debug.data;
    if (info?.is_valid === false) throw new MetaGraphError('El token de Meta no es válido.');
    if (info?.expires_at && info.expires_at > 0) expiresAt = new Date(info.expires_at * 1000);
    if (!info?.expires_at) expiresAt = null;
    const kind = (info?.type || '').toUpperCase();
    if (kind.includes('SYSTEM')) tokenType = 'system_user';
    return {
      token: current,
      expiresAt,
      tokenType,
      scopes: (info?.scopes ?? []).join(','),
    };
  } catch (error) {
    if (error instanceof MetaGraphError && error.message.includes('no es válido')) throw error;
    return { token: current, expiresAt, tokenType, scopes: '' };
  }
}

export type NamedAsset = { id: string; name: string; category?: string };

function named(rows: { id?: string; name?: string; category?: string }[]): NamedAsset[] {
  const seen = new Set<string>();
  const out: NamedAsset[] = [];
  for (const row of rows) {
    const id = String(row.id ?? '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, name: String(row.name ?? id), category: row.category ? String(row.category) : undefined });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

async function collect(token: string, paths: string[], fields: string): Promise<NamedAsset[]> {
  const rows: { id?: string; name?: string; category?: string }[] = [];
  let lastError: Error | null = null;
  let ok = 0;
  for (const path of paths) {
    try {
      rows.push(...(await graphAll<{ id?: string; name?: string; category?: string }>(token, path, fields)));
      ok += 1;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }
  if (!ok && lastError) throw lastError;
  return named(rows);
}

export async function listBusinesses(token: string): Promise<NamedAsset[]> {
  return collect(token, ['me/businesses'], 'id,name');
}

export async function listAdAccounts(token: string, businessId: string): Promise<NamedAsset[]> {
  return collect(
    token,
    [`${businessId}/owned_ad_accounts`, `${businessId}/client_ad_accounts`],
    'id,name,account_id',
  );
}

export async function listPixels(token: string, businessId: string): Promise<NamedAsset[]> {
  return collect(token, [`${businessId}/owned_pixels`, `${businessId}/client_pixels`], 'id,name');
}

export async function listPages(token: string, businessId: string): Promise<NamedAsset[]> {
  return collect(
    token,
    ['me/accounts', `${businessId}/owned_pages`, `${businessId}/client_pages`],
    'id,name,category',
  );
}

export async function listCatalogs(token: string, businessId: string): Promise<NamedAsset[]> {
  return collect(
    token,
    [`${businessId}/owned_product_catalogs`, `${businessId}/client_product_catalogs`],
    'id,name',
  );
}

export async function facebookUserName(token: string): Promise<string> {
  try {
    const me = await graphGet<{ name?: string }>(token, 'me', { fields: 'id,name' });
    return me.name?.trim() || '';
  } catch {
    return '';
  }
}
