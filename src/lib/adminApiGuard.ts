import { NextResponse } from 'next/server';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import type { AdminSessionUser } from '@/lib/adminAuth';
import { getAdminSessionUser } from '@/lib/adminSession';

export async function requireAdminApi(
  secret: string,
): Promise<{ denied: NextResponse; user?: undefined } | { denied: null; user: AdminSessionUser }> {
  if (!isAdminPathSecretValid(secret)) {
    return { denied: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  }
  const user = await getAdminSessionUser();
  if (!user) {
    return { denied: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) };
  }
  return { denied: null, user };
}

/** Compat: solo valida secret + sesión. Preferir `requireAdminApi`. */
export async function assertAdminApi(secret: string): Promise<NextResponse | null> {
  const auth = await requireAdminApi(secret);
  return auth.denied ?? null;
}
