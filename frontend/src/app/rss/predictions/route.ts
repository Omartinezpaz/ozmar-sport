import { NextResponse } from 'next/server';
import { generatePickSummary } from '@/lib/seo';

export const revalidate = 300; // 5 minutos

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ozmar-sports.com';
  
  // Mock de predicciones recientes (en prod: fetch API)
  const predictions = [
    {
      id: 1,
      pick: 'Real Madrid Gana',
      odds_taken: 1.85,
      ev_value: 12.5,
      confidence: 'alta',
      kickoff_at: new Date().toISOString(),
      match: {
        home_team: 'Real Madrid',
        away_team: 'Barcelona',
        league_name: 'LaLiga'
      }
    }
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>OZMAR Sports · Predicciones IA</title>
    <link>${baseUrl}</link>
    <description>Predicciones deportivas de alta precisión generadas por IA.</description>
    <language>es-ES</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${predictions.map(pred => `
    <item>
      <title>${pred.pick} | ${pred.match.home_team} vs ${pred.match.away_team}</title>
      <link>${baseUrl}/dashboard/picks/${pred.id}</link>
      <description>${generatePickSummary(pred as any)}</description>
      <pubDate>${new Date(pred.kickoff_at).toUTCString()}</pubDate>
      <guid>${baseUrl}/pick/${pred.id}</guid>
    </item>`).join('')}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
    }
  });
}
