import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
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
        hostname: '*.public.blob.vercel-storage.com',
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
        source: '/telefilms-logo.webp',
        headers: [{ key: 'Cache-Control', value: LONG_CACHE_IMMUTABLE }],
      },
      {
        source:
          '/LOGO_HORIZONTAL_TELEFILMS_FONDO_BLANCO_GRIS-removebg-preview.png',
        headers: [{ key: 'Cache-Control', value: LONG_CACHE_IMMUTABLE }],
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '120mb',
    },
  },
};

export default (phase: string) => {
  // Evita corrupción de chunks/manifests cuando se corre `dev` y `build` alternados:
  // `next build` usa otro distDir y no pisa el cache del `next dev`.
  // En Netlify, el plugin de Next.js espera el output en `.next`.
  const isNetlify = process.env.NETLIFY === 'true';
  const isVercel = Boolean(process.env.VERCEL);
  const distDir =
    phase === PHASE_PRODUCTION_BUILD
      ? isNetlify || isVercel
        ? '.next'
        : '.next-build'
      : '.next';
  return withNextIntl({ ...baseConfig, distDir });
};
