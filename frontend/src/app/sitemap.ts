import { MetadataRoute } from 'next'
import { locales } from '@/i18n-config'

const BASE_URL = 'https://ozmar-sports.com'
const API_URL = process.env.BACKEND_INTERNAL_URL || 'http://localhost:8000'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let leagues: string[] = []
  let teams: string[] = []
  let blog: string[] = []
  let matches: string[] = []

  try {
    const response = await fetch(`${API_URL}/api/v1/seo/slugs`, {
      next: { revalidate: 3600 } // Revalidar cada hora
    })
    if (response.ok) {
      const data = await response.json()
      leagues = data.leagues || []
      teams = data.teams || []
      blog = data.blog || []
      matches = data.matches || []
    }
  } catch (error) {
    console.error('Error fetching slugs for sitemap:', error)
  }
  
  const staticRoutes = [
    '',
    '/pricing',
    '/auth/login',
    '/auth/register',
    '/predicciones',
    '/quinielas',
    '/track-record',
    '/blog'
  ]

  const routes: MetadataRoute.Sitemap = []

  // Generar rutas para cada idioma
  locales.forEach((locale) => {
    // 1. Rutas estáticas
    staticRoutes.forEach((route) => {
      routes.push({
        url: `${BASE_URL}/${locale}${route}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: route === '' ? 1 : 0.8,
      })
    })

    // 2. Rutas dinámicas de ligas
    leagues.forEach((slug) => {
      routes.push({
        url: `${BASE_URL}/${locale}/ligas/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.7,
      })
    })

    // 3. Rutas dinámicas de equipos
    teams.forEach((slug) => {
      routes.push({
        url: `${BASE_URL}/${locale}/equipos/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      })
    })

    // 4. Rutas dinámicas de blog
    blog.forEach((slug) => {
      routes.push({
        url: `${BASE_URL}/${locale}/blog/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.5,
      })
    })

    // 5. Rutas dinámicas de partidos
    matches.forEach((slug) => {
      routes.push({
        url: `${BASE_URL}/${locale}/partidos/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'always',
        priority: 0.9,
      })
    })
  })

  return routes
}
