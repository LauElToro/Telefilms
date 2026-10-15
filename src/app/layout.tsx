import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Montserrat } from 'next/font/google';
import './globals.css';
import './palettes.css';

export const metadata: Metadata = {
  icons: {
    icon: [{ url: '/favicon.png', type: 'image/png' }],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
};

/** Cuerpo y botones: Gotham Book (archivos del cliente). Títulos, menú, subtítulos y noticias: Montserrat. */
const gotham = localFont({
  src: [
    { path: '../fonts/GothamBook.otf', weight: '400', style: 'normal' },
    { path: '../fonts/GothamItalic.otf', weight: '400', style: 'italic' },
    { path: '../fonts/GothamMedium.otf', weight: '500', style: 'normal' },
    { path: '../fonts/GothamBold.otf', weight: '700', style: 'normal' },
    { path: '../fonts/GothamBoldItalic.otf', weight: '700', style: 'italic' },
  ],
  variable: '--font-gotham',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['400', '500', '600', '700'],
});

export const viewport: Viewport = {
  themeColor: '#000019',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${gotham.variable} ${montserrat.variable}`}
      data-theme="dark"
      data-palette
      data-menu="light"
      data-footer="light"
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
