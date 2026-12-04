import { getAdminSessionUser } from '@/lib/adminSession';
import { canAccessModule, canMutateCanonical, type AdminSessionUser } from '@/lib/adminAuth';
import { COUNTRY_LABELS, type CountryCode } from '@/lib/countries';
import AdminFrame, { type AdminNavKey } from '@/components/admin/AdminFrame';

function navFor(user: AdminSessionUser | null): AdminNavKey[] {
  if (!user) return ['dashboard'];
  const keys: AdminNavKey[] = ['dashboard'];
  if (canAccessModule(user, 'films')) keys.push('films');
  keys.push('cinemas');
  if (canAccessModule(user, 'films') && canMutateCanonical(user)) keys.push('actors');
  if (canAccessModule(user, 'home') && (canMutateCanonical(user) || (user.scope === 'COUNTRY' && user.country))) {
    keys.push('banners');
  }
  if (canAccessModule(user, 'press')) keys.push('press');
  if (canAccessModule(user, 'site')) keys.push('site');
  if (canAccessModule(user, 'newsletter')) keys.push('newsletter');
  keys.push('meta');
  if (user.scope !== 'COUNTRY' || canAccessModule(user, 'users')) keys.push('users');
  return keys;
}

export function scopeLabel(user: Pick<AdminSessionUser, 'scope' | 'country'>): string {
  switch (user.scope) {
    case 'SUPERADMIN':
      return 'Superadmin · Global';
    case 'REGIONAL':
      return 'Regional · LATAM';
    case 'EU':
      return 'Europa · España';
    default:
      return user.country ? `País · ${COUNTRY_LABELS[user.country as CountryCode] ?? user.country}` : 'País';
  }
}

export default async function AdminShell({ secret, children }: { secret: string; children: React.ReactNode }) {
  const user = await getAdminSessionUser();
  return (
    <AdminFrame
      secret={secret}
      nav={navFor(user)}
      user={user ? { username: user.username, scope: scopeLabel(user) } : null}
    >
      {children}
    </AdminFrame>
  );
}
