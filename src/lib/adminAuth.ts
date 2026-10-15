import type { AdminUser, Prisma } from '@prisma/client';
import {
  ADMIN_MODULES,
  EU_COUNTRIES,
  FIELD_PERMISSIONS,
  LATAM_COUNTRIES,
  regionForAdminScope,
  SETTINGS_REGIONAL_EU,
  SETTINGS_REGIONAL_LATAM,
  type AdminModule,
  type AdminScope,
  type FieldPermission,
} from '@/lib/countries';

export type AdminSessionUser = {
  id: string;
  username: string;
  scope: AdminScope;
  country: string | null;
  modules: AdminModule[];
  fieldPermissions: FieldPermission[];
};

export function parseJsonArray(raw: string | null | undefined): string[] {
  try {
    const v = JSON.parse(raw || '[]');
    return Array.isArray(v) ? v.map((x) => String(x)) : [];
  } catch {
    return [];
  }
}

export function toAdminSessionUser(row: AdminUser): AdminSessionUser {
  const modules = parseJsonArray(row.modulesJson).filter((m): m is AdminModule =>
    (ADMIN_MODULES as readonly string[]).includes(m),
  );
  const fieldPermissions = parseJsonArray(row.fieldPermissionsJson).filter(
    (m): m is FieldPermission => (FIELD_PERMISSIONS as readonly string[]).includes(m),
  );
  return {
    id: row.id,
    username: row.username,
    scope: row.scope as AdminScope,
    country: row.country,
    modules,
    fieldPermissions,
  };
}

export function canAccessModule(user: AdminSessionUser, module: AdminModule): boolean {
  if (user.scope === 'SUPERADMIN') return true;
  return user.modules.includes(module);
}

export function canEditField(user: AdminSessionUser, field: FieldPermission): boolean {
  if (user.scope === 'SUPERADMIN' || user.scope === 'REGIONAL' || user.scope === 'EU') {
    return true;
  }
  return user.fieldPermissions.includes(field);
}

export function canMutateCanonical(user: AdminSessionUser): boolean {
  return user.scope === 'SUPERADMIN' || user.scope === 'REGIONAL' || user.scope === 'EU';
}

export function contentRegionForUser(user: AdminSessionUser): 'LATAM' | 'EU' | null {
  return regionForAdminScope(user.scope, user.country);
}

/** Región sobre la que opera el usuario; solo SUPERADMIN puede elegir. */
export function resolveAdminRegion(user: AdminSessionUser, requested?: unknown): 'LATAM' | 'EU' {
  return contentRegionForUser(user) ?? (requested === 'EU' ? 'EU' : 'LATAM');
}

/** Filas de `SiteSettings` que puede editar: default regional (`_LATAM`/`_EU`) y/o países. */
export function editableSiteSettingsKeys(user: AdminSessionUser): string[] {
  const latam = [SETTINGS_REGIONAL_LATAM, ...LATAM_COUNTRIES];
  const eu = [SETTINGS_REGIONAL_EU, ...EU_COUNTRIES];
  if (user.scope === 'SUPERADMIN') return [...latam, ...eu];
  if (user.scope === 'REGIONAL') return latam;
  if (user.scope === 'EU') return eu;
  return user.country ? [user.country] : [];
}

export function newsletterScopeWhere(user: AdminSessionUser): Prisma.NewsletterLeadWhereInput {
  if (user.scope === 'SUPERADMIN') return {};
  if (user.scope === 'EU') return { country: 'ES' };
  if (user.scope === 'REGIONAL') return { country: { not: 'ES' } };
  return { country: user.country ?? '__none__' };
}

export function canAccessRegion(user: AdminSessionUser, region: string): boolean {
  if (user.scope === 'SUPERADMIN') return true;
  const own = contentRegionForUser(user);
  return own === region;
}

export const FIELD_TO_FILM_KEYS: Record<FieldPermission, string[]> = {
  title: ['title'],
  subtitle: ['subtitle'],
  image: ['thumbnailUrl'],
  backdrop: ['backdropUrl'],
  description: ['description'],
  cast: ['castText'],
  director: ['director'],
  duration: ['duration'],
  genres: ['genres', 'genresJson'],
  trailer: ['youtubeTrailerId', 'videoUrl'],
  gallery: ['gallery'],
  visibility: ['hidden', 'published'],
};
