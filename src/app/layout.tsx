import type { ReactNode } from 'react';
import type { Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';

/** Montserrat como sustituto web de Gotham; la pila CSS en globals incluye "Gotham" por si hay fuentes locales. */
const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['300', '400', '500', '600', '700'],
});

export const viewport: Viewport = {
  themeColor: '#050505',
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
      className={montserrat.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
