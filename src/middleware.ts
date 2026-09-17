import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { isCountryCode, type CountryCode } from './lib/countries';
import { countryCookieHeader, countryFromIpHeader, readCountryCookie } from './lib/geo';

const intlMiddleware = createMiddleware(routing);

function detectedCountry(request: NextRequest): CountryCode {
  return (
    readCountryCookie(request.headers.get('cookie')) ??
    countryFromIpHeader(
      request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country'),
    )
  );
}

function redirectTo(request: NextRequest, pathname: string, country?: CountryCode) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  const res = NextResponse.redirect(url);
  if (country) {
    res.headers.append('Set-Cookie', countryCookieHeader(country));
    res.headers.append('Set-Cookie', `NEXT_LOCALE=${country}; Path=/; SameSite=Lax`);
  }
  return res;
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  const parts = pathname.split('/').filter(Boolean);
  const countryHint = detectedCountry(request);

  // Legacy language prefixes: /es, /en, /es/browse → /AR or cookie country
  if (parts[0] === 'es' || parts[0] === 'en') {
    const rest = parts.slice(1).join('/');
    return redirectTo(request, `/${countryHint}${rest ? `/${rest}` : ''}`, countryHint);
  }

  // Ghost path after geo+locale: /AR/es, /MX/en/browse → /AR, /MX/browse
  const pathCountry = parts[0];
  if (isCountryCode(pathCountry) && (parts[1] === 'es' || parts[1] === 'en')) {
    const rest = parts.slice(2).join('/');
    return redirectTo(request, `/${pathCountry}${rest ? `/${rest}` : ''}`, pathCountry);
  }

  if (!isCountryCode(parts[0])) {
    const rest = parts.join('/');
    return redirectTo(request, `/${countryHint}${rest ? `/${rest}` : ''}`, countryHint);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/', '/(AR|MX|CL|PE|CO|BO|UY|PY|EC|ES|es|en)/:path*', '/((?!_next|_vercel|api|.*\\..*).*)'],
};
