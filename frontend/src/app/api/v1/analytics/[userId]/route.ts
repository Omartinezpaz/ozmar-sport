import { NextRequest, NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

/**
 * NAMED EXPORT: GET (Requerido para App Router Route Handlers)
 * Evita errores de Webpack al no usar export default.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  const { userId } = params;
  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'month';

  try {
    const getCachedMetrics = unstable_cache(
      async (id: string, p: string) => {
        const apiUrl = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';
        const res = await fetch(`${apiUrl}/api/v1/analytics/user/${id}?period=${p}`, {
            next: { revalidate: 300 }
        });
        if (!res.ok) throw new Error('Backend unreachabe');
        return res.json();
      },
      [`analytics-${userId}-${period}`],
      { revalidate: 300 }
    );

    const data = await getCachedMetrics(userId, period);

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Performance-Max': 'true'
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Edge Analytics Error' }, { status: 502 });
  }
}
