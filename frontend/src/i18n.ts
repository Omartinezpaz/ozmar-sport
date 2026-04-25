import {notFound} from 'next/navigation';
import {getRequestConfig} from 'next-intl/server';
import {locales, Locale} from './i18n-config';

// Configuración de next-intl
export default getRequestConfig(async ({locale}) => {
  // Validar que el locale sea soportado
  if (!locales.includes(locale as any)) notFound();

  return {
    // Cargar traducciones por namespace
    messages: {
      common: (await import(`../messages/${locale}/common.json`)).default,
      auth: (await import(`../messages/${locale}/auth.json`)).default,
      picks: (await import(`../messages/${locale}/picks.json`)).default,
      quinielas: (await import(`../messages/${locale}/quinielas.json`)).default,
      tier: (await import(`../messages/${locale}/tier.json`)).default,
      navigation: (await import(`../messages/${locale}/navigation.json`)).default,
      analytics: (await import(`../messages/${locale}/analytics.json`)).default,
    }
  };
});
