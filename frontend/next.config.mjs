import createNextIntlPlugin from 'next-intl/plugin';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimizaciones de compilación
  reactStrictMode: true,
  swcMinify: true,
  
  // Imágenes: Configuración élite para Performance Max
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'api.ozmar-sports.com' },
      { protocol: 'https', hostname: 'livescore-api.com' },
      { protocol: 'https', hostname: '**' }
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 31536000,
    deviceSizes: [320, 640, 768, 1024, 1280, 1920],
  },
  
  // Headers de seguridad y caching avanzado
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
        ]
      },
      {
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
      }
    ];
  },
  
  // Experimental: Optimizaciones de paquetes
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion'],
  },

  // Proxies para evitar CORS en desarrollo y habilitar Edge Proxy
  async rewrites() {
    const backendUrl = process.env.BACKEND_INTERNAL_URL || "http://backend:8000";
    return [
      {
        source: "/sitemap.xml",
        destination: `${backendUrl}/api/v1/sitemap.xml`
      },
      {
        source: "/robots.txt",
        destination: `${backendUrl}/api/v1/robots.txt`
      },
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`
      },
      {
        source: "/api/external/:path*",
        destination: `${process.env.BACKEND_INTERNAL_URL || "http://backend:8000"}/api/:path*`
      }
    ]
  },

  compress: true,
  poweredByHeader: false,
  
  // ✅ Logging estructurado para depuración élite
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');
export default withNextIntl(nextConfig);
