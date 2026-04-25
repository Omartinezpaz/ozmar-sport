import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, Barlow_Condensed, Barlow } from 'next/font/google';
import '../globals.css';
import { Providers } from '@/components/providers';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { ErrorMonitorProvider } from '@/components/ErrorMonitorProvider';
import PageTransition from '@/components/ui/PageTransition';
import { PerformanceProvider } from '@/components/PerformanceProvider';
import { locales } from '@/i18n-config';
import { notFound } from 'next/navigation';
import { getTranslations, getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas', display: 'swap' });
const barlowCondensed = Barlow_Condensed({ weight: ['300', '400', '500', '600', '700'], subsets: ['latin'], variable: '--font-barlow-condensed', display: 'swap' });
const barlow = Barlow({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-barlow', display: 'swap' });

export const viewport: Viewport = { themeColor: '#080d12' };

type Props = {
  children: React.ReactNode;
  params: {locale: string};
};

export async function generateMetadata({params: {locale}}: Props): Promise<Metadata> {
  if (!locales.includes(locale as any)) notFound();
  
  const t = await getTranslations({locale, namespace: 'common'});
  
  return {
    title: {
      default: t('app.name'),
      template: `%s | ${t('app.name')}`
    },
    description: t('app.tagline'),
    alternates: {
      languages: Object.fromEntries(
        locales.map(loc => [loc, `/${loc}`])
      )
    }
  };
}

export default async function LocaleLayout({children, params: {locale}}: Props) {
  if (!locales.includes(locale as any)) notFound();
  
  // Inyectar hreflang tags en head
  const hreflangTags = locales
    .filter(loc => loc !== locale)
    .map(loc => (
      <link 
        key={loc} 
        rel="alternate" 
        hrefLang={loc} 
        href={`https://ozmar-sports.com/${loc}`} 
      />
    ));

  // Cargar mensajes para Client Components
  const messages = await getMessages();
  
  return (
    <html lang={locale} className={`${bebas.variable} ${barlowCondensed.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head>
        {hreflangTags}
        <link rel="alternate" hrefLang="x-default" href="https://ozmar-sports.com" />
      </head>
      <body className="bg-white text-slate-900 antialiased" suppressHydrationWarning>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
          <PerformanceProvider>
            <ErrorMonitorProvider>
              <ToastProvider>
                <PageTransition>
                  {children}
                </PageTransition>
              </ToastProvider>
            </ErrorMonitorProvider>
          </PerformanceProvider>
        </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
