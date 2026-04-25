export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ozmar-sports.com';
  
  const robots = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Sitemap: ${baseUrl}/sitemap.xml

# Crawlers específicos
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /`;

  return new Response(robots, {
    headers: { 'Content-Type': 'text/plain' }
  });
}
