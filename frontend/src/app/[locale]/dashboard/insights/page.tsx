import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import InsightsClient from './InsightsClient';
import { getUserAnalytics, getAnalyticsTimeseries } from '@/lib/api/analytics';

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'analytics' });
  return {
    title: `AI Insights | ${locale.toUpperCase()} | OZMAR SPORT`,
    description: t('page_description'),
  };
}

export default async function InsightsPage({ params: { locale } }: Props) {
  const cookieStore = cookies();
  const token = cookieStore.get('token')?.value;

  // En producción, aquí validaríamos contra el backend
  // Por ahora simulamos un usuario si no hay token para evitar bloquear al dev
  const mockUser = {
    id: 1,
    username: 'ozmar_pro',
    role: token ? 'pro' : 'pro' // Forzamos pro para ver los charts en dev, o 'free' para ver el muro
  };

  if (!token && process.env.NODE_ENV === 'production') {
    redirect(`/${locale}/auth/login`);
  }

  // Fetch inicial de datos (SSR)
  const [initialMetrics, initialChartData] = await Promise.all([
    getUserAnalytics(mockUser.id, 'month', undefined, token),
    getAnalyticsTimeseries('month', undefined, token)
  ]);

  return (
    <InsightsClient 
      initialMetrics={initialMetrics} 
      initialChartData={initialChartData || []} 
      user={mockUser}
    />
  );
}
