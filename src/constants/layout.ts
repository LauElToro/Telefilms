/** Contenedor alineado: ancho casi completo, sin la columna estrecha de max-w-7xl que dejaba mucho negro a los lados. */
export const PAGE_SHELL =
  'w-full max-w-[min(100%,1920px)] mx-auto px-5 sm:px-6 md:px-8';

/** Grilla de pósters (catálogo y home): márgenes laterales más amplios que PAGE_SHELL. */
export const CATALOG_SHELL =
  'mx-auto w-full max-w-[1920px] px-5 sm:px-8 md:px-12 lg:px-[clamp(3.5rem,7vw,9rem)]';

/** Ancla post-hero en el home (scroll desde el hero → primera sección: quiénes somos). */
export const HOME_CATALOG_ANCHOR_ID = 'home-catalog';
