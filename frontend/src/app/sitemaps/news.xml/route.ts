import { NextResponse } from 'next/server';

export const revalidate = 7200; // 2 horas

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ozmar-sports.com';
  
  // Mock de noticias (en prod: fetch de SiteConfig/ContentItem)
  const news = [
    { slug: 'victoria-madrid-champions', updated_at: new Date().toISOString() },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${news.map(item => `
  <url>
    <loc>${baseUrl}/news/${item.slug}</loc>
    <lastmod>${item.updated_at}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`).join('')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'X-Robots-Tag': 'noindex'
    }
  });
}
