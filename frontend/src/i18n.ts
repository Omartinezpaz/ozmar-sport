import {notFound} from 'next/navigation';
import {getRequestConfig} from 'next-intl/server';
import {locales, Locale, defaultLocale} from './i18n-config';

// Configuración de next-intl
export default getRequestConfig(async ({requestLocale}) => {
  let locale = await requestLocale;

  // ✅ Fallback ultra-robusto: Si no hay locale (rutas no-mapeadas), usar el default
  if (!locale || !locales.includes(locale as any)) {
    locale = defaultLocale;
  }

  return {
    locale: locale as string, // ✅ Forzamos el retorno explícito solicitado por next-intl 3.22+
    messages: {
      common: (await import(`../messages/${locale}/common.json`)).default,
      auth: (await import(`../messages/${locale}/auth.json`)).default,
      picks: (await import(`../messages/${locale}/picks.json`)).default,
      quinielas: (await import(`../messages/${locale}/quinielas.json`)).default,
      tier: (await import(`../messages/${locale}/tier.json`)).default,
      navigation: (await import(`../messages/${locale}/navigation.json`)).default,
      analytics: (await import(`../messages/${locale}/analytics.json`)).default,
      landing: (await import(`../messages/${locale}/landing.json`)).default,
      dashboard: (await import(`../messages/${locale}/dashboard.json`)).default,
      settings: (await import(`../messages/${locale}/settings.json`)).default,
      admin: (await import(`../messages/${locale}/admin.json`)).default,
    }
  };
});
