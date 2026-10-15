export const ADMIN_THEME_COOKIE = 'df_admin_theme';

export type AdminTheme = 'dark' | 'light';

export function readAdminTheme(): AdminTheme {
  const el = document.querySelector<HTMLElement>('[data-role="admin-shell"]');
  return el?.dataset.adminTheme === 'light' ? 'light' : 'dark';
}

export function applyAdminTheme(theme: AdminTheme) {
  const el = document.querySelector<HTMLElement>('[data-role="admin-shell"]');
  if (el) el.dataset.adminTheme = theme;
  document.cookie = `${ADMIN_THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}
