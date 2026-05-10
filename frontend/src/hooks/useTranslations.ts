'use client';
import {useTranslations} from 'next-intl';
import {Locale, locales, defaultLocale, localeNames} from '@/i18n-config';
import {useParams, usePathname, useRouter} from 'next/navigation';

// Namespaces disponibles
export type Namespace = 'common' | 'auth' | 'picks' | 'quinielas' | 'tier' | 'navigation' | 'analytics' | 'dashboard' | 'landing' | 'settings' | 'admin';

// Hook tipado para traducciones
export function useT<N extends Namespace>(namespace: N) {
  return useTranslations(namespace);
}

// Hook para cambiar idioma
export function useLocale() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const locale = (params.locale as Locale) || defaultLocale;
  
  const getLocalizedPath = (path: string) => {
    if (path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    // Si ya tiene el locale, no lo añadimos de nuevo
    if (cleanPath.startsWith(`/${locale}/`) || cleanPath === `/${locale}`) return cleanPath;
    return `/${locale}${cleanPath === '/' ? '' : cleanPath}`;
  };
  
  const setLocale = async (newLocale: Locale) => {
    // Guardar preferencia en cookie para persistencia (usada por middleware si se configura)
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    
    // Si la ruta ya tiene el locale, lo reemplazamos. Si no, lo prefijamos.
    // Pero con localePrefix 'as-needed', Next-intl maneja mucho de esto.
    // La forma más segura con next-intl middleware es navegar a la ruta localizada.
    const newPath = pathname.replace(/^\/(es|en)\//, `/${newLocale}/`);
    
    if (newPath === pathname && !pathname.startsWith(`/${newLocale}`)) {
        // Si no se reemplazó nada (ej: estamos en el defaultLocale sin prefijo)
        router.push(`/${newLocale}${pathname}`);
    } else {
        router.push(newPath);
    }
  };
  
  return { locale, locales, defaultLocale, localeNames, setLocale, getLocalizedPath };
}
