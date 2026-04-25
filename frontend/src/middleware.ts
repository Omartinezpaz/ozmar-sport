import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale, localePrefix } from './i18n-config';

// 1. Crear el middleware de internacionalización
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix,
  localeDetection: true,
});

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 1. Definir tipos de rutas
  const isAuthRoute = pathname.includes('/login') || pathname.includes('/register');
  const isProtectedRoute = 
    pathname.includes('/dashboard') || 
    pathname.includes('/admin') ||
    pathname.includes('/welcome');

  // 2. Verificar token
  const token = request.cookies.get('auth_token')?.value;
  const locale = locales.find(l => pathname.startsWith(`/${l}`)) || defaultLocale;

  // 3. Redirección: Si está logueado e intenta ir a login/register
  if (token && isAuthRoute) {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }

  // 4. Redirección: Si NO está logueado e intenta ir a ruta protegida
  if (!token && isProtectedRoute) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    // Guardar URL original para redirección post-login
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 5. Ejecutar internacionalización
  return intlMiddleware(request);
}

export const config = {
  // Matcher para ejecutar middleware en rutas relevantes
  matcher: [
    // Habilitar para todos los paths excepto archivos estáticos y API
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ]
};
