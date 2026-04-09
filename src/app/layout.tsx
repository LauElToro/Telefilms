import type { Viewport } from 'next';
import Script from 'next/script';
import { Outfit, Playfair_Display } from 'next/font/google';
import { UiVersionProvider } from '@/components/UiVersionProvider';
import './globals.css';

const UI_VERSION_INIT = `(function(){try{var k='telefilms-ui-version';var v=localStorage.getItem(k);if(v!=='v2'&&v!=='v3'&&v!=='v1')v='v1';document.documentElement.setAttribute('data-ui-version',v);var b=document.body;if(b){b.classList.remove('tf-ui-v1','tf-ui-v2','tf-ui-v3');b.classList.add('tf-ui-'+v);}document.documentElement.style.colorScheme=v==='v3'?'light':'dark';}catch(e){document.documentElement.setAttribute('data-ui-version','v1');document.documentElement.style.colorScheme='dark';}})();`;

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['300', '400', '500', '600', '700'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['400', '700'],
  style: ['normal', 'italic'],
});

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${outfit.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <Script id="telefilms-ui-version" strategy="beforeInteractive">
          {UI_VERSION_INIT}
        </Script>
        <UiVersionProvider>{children}</UiVersionProvider>
      </body>
    </html>
  );
}
