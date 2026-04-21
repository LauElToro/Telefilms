import type { Editorial } from '@/types';

function trimExternal(e: Pick<Editorial, 'externalUrl'>): string {
  return (e.externalUrl ?? '').trim();
}

/** `true` si la nota debe abrirse fuera del sitio (http/https). */
export function isExternalEditorialLink(e: Pick<Editorial, 'externalUrl'>): boolean {
  const u = trimExternal(e);
  return /^https?:\/\//i.test(u);
}

export function getEditorialInternalPath(id: string): string {
  return `/editorial/${id}`;
}
