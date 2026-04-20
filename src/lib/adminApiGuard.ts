import { NextResponse } from 'next/server';
import { isAdminPathSecretValid } from '@/lib/adminEnv';
import { readAdminSessionCookie, verifyAdminSessionToken } from '@/lib/adminSession';

export async function assertAdminApi(secret: string): Promise<NextResponse | null> {
  if (!isAdminPathSecretValid(secret)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  const raw = await readAdminSessionCookie();
  if (!verifyAdminSessionToken(raw)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return null;
}
