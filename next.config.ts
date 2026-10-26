import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const extraImageHosts =
  process.env.NEXT_IMAGE_HOSTS?.split(',')
    .map((h) => h.trim())
    .filter(Boolean) ?? [];

const LONG_CACHE_IMMUTABLE =
  'public, max-age=31536000, stale-while-revalidate=86400';

const baseConfig: NextConfig = {
  output: 'standalone',
  images: {
    /** Más tiempo en CDN / caché del optimizador (`/_next/image`). Máx. admitido por Next: 31 días. */
    minimumCacheTTL: 60 * 60 * 24 * 31,
    /** 75 queda para el resto. 90 es el que usan hero, pósters y noticias. */
    qualities: [75, 90],
    remotePatterns: [
      // Permitir imágenes desde cualquier host (útil para CMS/URLs externas variables).
      // Nota: mantener en mente la superficie de riesgo si aceptás URLs arbitrarias desde usuarios.
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '**',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.produ.com',
        pathname: '/**',
      },
      ...extraImageHosts.map((hostname) => ({
        protocol: 'https' as const,
        hostname,
        pathname: '/**' as const,
      })),
    ],
  },
  async headers() {
    return [
      {
        source: '/favicon.png',
        headers: [{ key: 'Cache-Control', value: LONG_CACHE_IMMUTABLE }],
      },
      {
        source: '/diamond-films-logo.png',
        headers: [{ key: 'Cache-Control', value: LONG_CACHE_IMMUTABLE }],
      },
    ];
  },
  async redirects() {
    return [{ source: '/:locale/contact', destination: '/:locale', permanent: true }];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '120mb',
    },
  },
};

export default withNextIntl(baseConfig);
