# Diamond Films — sitio + admin (Next.js + Prisma + Postgres)

Sitio público + panel admin (CMS) para **Diamond Films** (catálogo, banners, press y settings), construido con [Next.js](https://nextjs.org/) (App Router) y Prisma.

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
| DB | Postgres (local con Docker), Prisma |

## Levantar el proyecto (un comando)

Requisitos:

- Node.js 20+
- Docker Desktop (con `docker compose`)

Pasos:

```bash
npm install
copy .env.example .env
npm run setup
npm run dev
```

- Sitio: `http://localhost:3000`
- Admin: `http://localhost:3000/admin/<ADMIN_PATH_SECRET>/login` (el secret está en `.env`)

`npm run setup` hace:

- Levanta Postgres con `docker compose`
- Aplica schema con Prisma (`db push`)
- Ejecuta seed (`prisma/seed.mjs`)
- Intenta sincronizar imágenes locales (si existen) con `sync-posters`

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
npm run setup    # levanta db + prisma + seed + sync imágenes (si hay)
npm run db:clone # exporta todo lo cargado a otra base local (db_clone)
```

## Requisitos

- Node.js 20 o superior
- Docker Desktop (para la DB local)

## Variables de entorno

Copia `.env.example` a `.env` (recomendado para scripts Node con `--env-file=.env`) o a `.env.local` (Next) si preferís.

Variables principales:

- **`DATABASE_URL` / `PRISMA_DATABASE_URL`**: conexión Postgres (local o remota).
- **`ADMIN_PATH_SECRET`**: segmento secreto de la URL del admin.
- **`ADMIN_USERNAME` / `ADMIN_PASSWORD`**: credenciales fijas del panel.
- **`BLOB_READ_WRITE_TOKEN`**: opcional, para subir imágenes a Vercel Blob desde el admin (en local podés usar URLs o sync local).

- **`NEXT_PUBLIC_SITE_URL`** — URL canónica del sitio (producción o preview en Netlify) para sitemap y enlaces absolutos.

## Base de datos (local)

La DB local se levanta con:

```bash
docker compose up -d db
```

Y Prisma se aplica con:

```bash
npx prisma db push
npx prisma db seed
```

## Seed de imágenes “ya existentes” (local, sin Blob)

Si tenés posters/backdrops en una carpeta local, podés hacer que el proyecto los copie a `public/uploads` y actualice la DB para apuntar a esas rutas.

Convención esperada:

```
seed-assets/
  films/
    posters/
      <slug>.jpg|png|webp
    backdrops/
      <slug>.jpg|png|webp
```

Luego:

```bash
npm run sync-posters
```

Notas:

- El **slug se deriva del título** (normaliza a minúsculas y guiones). Si no matchea, renombrá los archivos o ajustá `scripts/sync-posters-from-folder.mjs`.
- Las URLs quedan como `/uploads/films/posters/...` y `/uploads/films/backdrops/...`.

## Exportar lo que ya está cargado a otra DB (clonar)

Para clonar *todos los datos* desde `db` a `db_clone` (otra instancia Postgres local en el puerto 5433):

```bash
npm run db:clone
```

Con esto queda una segunda DB lista para usar/exportar (por ejemplo para tests, migraciones o backups locales).

## Despliegue en Netlify

1. Conecta el repositorio en Netlify.
2. Se usa `netlify.toml`: comando `npm run build` y plugin `@netlify/plugin-nextjs`.
3. No hace falta configurar `publish` a mano; el plugin gestiona el output de Next.js.
4. Redirecciones opcionales en `netlify.toml` y `public/_redirects` envían rutas sin locale (p. ej. `/collections`) a `/es/collections`, etc. Detalle en `public/netlify-sections.txt`.

## Imágenes remotas

`next.config.ts` declara `images.remotePatterns` para `picsum.photos` (placeholders). Amplía los hosts permitidos si enlazas otros dominios.
