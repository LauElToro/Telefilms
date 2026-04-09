import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import JsonLdHome from '@/components/JsonLdHome';
import {
  getSiteUrl,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_NAME,
} from '@/lib/site';

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: 'website',
    locale: 'es',
    url: siteUrl,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: '/telefilms-logo.webp', alt: `${SITE_NAME} — logo` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  keywords: [
    'Telefilms',
    'streaming cine',
    'películas online',
    'colecciones cine',
    'catálogo películas',
    'editorial cine',
  ],
};

export default function HomePage() {
  return (
    <>
      <JsonLdHome />
      <HomeClient />
    </>
  );
}
