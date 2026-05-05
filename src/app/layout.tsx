import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';

export const metadata: Metadata = {
  icons: {
    icon: [{ url: '/favicon.png', type: 'image/png' }],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
};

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
      data-theme="dark"
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <script
          // Set theme before hydration to avoid flash. Default stays dark unless user chose light.
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k='telefilms.theme';var t=localStorage.getItem(k);if(t!=='light'&&t!=='dark'){t='dark'}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
