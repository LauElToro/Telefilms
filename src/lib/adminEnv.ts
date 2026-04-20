export function getAdminPathSecret(): string | undefined {
  return process.env.ADMIN_PATH_SECRET?.trim();
}

export function getAdminCredentials(): { user: string; pass: string } | null {
  const user = process.env.ADMIN_USERNAME?.trim();
  const pass = process.env.ADMIN_PASSWORD?.trim();
  if (!user || !pass) return null;
  return { user, pass };
}

export function getAdminSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    'dev-only-change-admin-session-secret'
  );
}

export function isAdminPathSecretValid(segment: string): boolean {
  const expected = getAdminPathSecret();
  if (!expected) return false;
  return timingSafeEqual(segment, expected);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) {
    out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return out === 0;
}
