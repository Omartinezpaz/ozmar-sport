// Idiomas soportados
export const locales = ['es', 'en'] as const;
export type Locale = typeof locales[number];

// Idioma por defecto
export const defaultLocale: Locale = 'es';

// Prefijo de locale en URLs
export const localePrefix = 'as-needed'; 

// Mapeo de nombres de idioma para UI
export const localeNames: Record<Locale, string> = {
  es: 'Español',
  en: 'English'
};
