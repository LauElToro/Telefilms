# Telefilms — frontend

Front-end de la plataforma **Telefilms** (colecciones, catálogo y editorial), construido con [Next.js](https://nextjs.org/) (App Router) y preparado para desplegar en [Netlify](https://www.netlify.com/).

## Stack

| Área | Tecnología |
|------|------------|
| Framework | Next.js 15 (App Router), React 19 |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS v4 (`@tailwindcss/postcss`) |
| i18n | [next-intl](https://next-intl-docs.vercel.app/) — locales `es` y `en` |
| Animación | [Motion](https://motion.dev/) (antes Framer Motion) |
| Iconos | [lucide-react](https://lucide.dev/) |
| Despliegue | `@netlify/plugin-nextjs` |

## Estructura del proyecto

```
src/
  app/
    layout.tsx              # Raíz: fuentes Google (Outfit, Playfair Display), globals.css
    globals.css             # Tailwind + tokens de marca (colores, tipografía)
    robots.ts               # robots.txt dinámico
    sitemap.ts              # sitemap con locales, colecciones, editorial y artículos
    HomeClient.tsx          # Cliente de la home (hero, filas de contenido, etc.)
    [locale]/
      layout.tsx            # next-intl: mensajes, `LocaleHtmlLang`, static params por locale
      page.tsx              # Home por idioma
      browse/page.tsx       # Explorar (catálogo en rejilla + filtros por género)
      collections/page.tsx  # Colecciones
      editorial/page.tsx    # Índice editorial
      editorial/[id]/       # Artículo editorial (ids mock en `mockData`)
  components/               # UI reutilizable (Navbar, Footer, Hero, FilmRow, cards, etc.)
  constants/layout.ts       # Anchos / padding del shell (`PAGE_SHELL`)
  data/mockData.ts          # Datos de ejemplo (películas, editorial, ids)
  i18n/
    routing.ts              # `defineRouting`: locales, defaultLocale, localePrefix
    request.ts              # Plugin next-intl en `next.config.ts`
    navigation.ts           # `Link`, `useRouter`, etc. conscientes del locale
  lib/
    site.ts                 # `SITE_NAME`, `getSiteUrl()` (usa `NEXT_PUBLIC_SITE_URL`)
    localeAlternates.ts     # Alternates / hreflang para subrutas
  middleware.ts             # Middleware de next-intl (matcher de rutas)
  types.ts                  # Tipos compartidos
messages/
  es.json, en.json          # Cadenas de UI para next-intl
public/
  _redirects                # Redirecciones Netlify (atajos sin prefijo → /es/…)
  netlify-sections.txt      # Documentación legible de URLs y redirecciones
```

## Internacionalización (i18n)

- **Locales:** `es` (por defecto) y `en`.
- **Prefijo obligatorio:** todas las URLs públicas llevan `/es/...` o `/en/...` (`localePrefix: 'always'` en `src/i18n/routing.ts`).
- La raíz `/` la resuelve el middleware de next-intl hacia el locale por defecto.
- Navegación interna: usar `Link` y hooks desde `@/i18n/navigation` para no perder el segmento de idioma.
- Traducciones: claves en `messages/es.json` y `messages/en.json`; en componentes, `useTranslations('…')` o equivalentes del servidor según la página.

## Rutas de la aplicación

| Ruta | Descripción |
|------|-------------|
| `/{locale}` | Home |
| `/{locale}/browse` | Explorar: catálogo en rejilla y filtros por género (datos mock) |
| `/{locale}/collections` | Colecciones |
| `/{locale}/editorial` | Listado editorial |
| `/{locale}/editorial/{id}` | Artículo (ids definidos en `EDITORIAL_IDS` en `mockData`) |

En Netlify, `/browse` (sin prefijo de idioma) redirige a `/es/browse` (ver `netlify.toml` y `public/_redirects`).

## Estilos y marca

- Variables CSS de fuentes: `--font-outfit`, `--font-playfair` (definidas en el layout raíz).
- Paleta y utilidades en `globals.css` (por ejemplo `bg-brand-black`, `text-brand-blue`).
- Componentes de página suelen envolverse con `InnerLayout` (navbar fija + footer) donde aplique.

## SEO y metadatos

- **`src/app/sitemap.ts`:** URLs por locale para home, explorar, colecciones, editorial y cada id editorial.
- **`src/app/robots.ts`:** generación de `robots.txt`.
- **`getSiteUrl()`** en `src/lib/site.ts:** base para sitemap y metadatos; configurable con `NEXT_PUBLIC_SITE_URL` (ver `.env.example`).
- Componentes como `JsonLdHome` / secciones SEO en home según la implementación actual.

## Datos

- Contenido de demostración en `src/data/mockData.ts` (películas, entradas editorial, etc.). Sustituir o conectar a API/backend cuando exista.

## Scripts

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
npm run lint     # tsc --noEmit
```

## Requisitos

- Node.js 20 o superior

## Variables de entorno

Copia `.env.example` a `.env.local` si necesitas:

- **`NEXT_PUBLIC_SITE_URL`** — URL canónica del sitio (producción o preview en Netlify) para sitemap y enlaces absolutos.

## Despliegue en Netlify

1. Conecta el repositorio en Netlify.
2. Se usa `netlify.toml`: comando `npm run build` y plugin `@netlify/plugin-nextjs`.
3. No hace falta configurar `publish` a mano; el plugin gestiona el output de Next.js.
4. Redirecciones opcionales en `netlify.toml` y `public/_redirects` envían rutas sin locale (p. ej. `/collections`) a `/es/collections`, etc. Detalle en `public/netlify-sections.txt`.

## Imágenes remotas

`next.config.ts` declara `images.remotePatterns` para `picsum.photos` (placeholders). Amplía los hosts permitidos si enlazas otros dominios.
