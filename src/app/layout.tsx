import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Montserrat, Playfair_Display } from 'next/font/google';
import './globals.css';

export const metadata: Metadata = {
  icons: {
    icon: [{ url: '/favicon.png', type: 'image/png' }],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
};

/** Cuerpo: Gotham Book (archivos del cliente). Menú y rótulos: Montserrat. Títulos de película: Playfair Display. */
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

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['500', '600', '700'],
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#211915',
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
      className={`${gotham.variable} ${montserrat.variable} ${playfair.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.theme='dark';`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
