import { Metadata, Viewport } from "next";
import { getTranslations } from "next-intl/server";
import { WorldCupPoolClient } from "./WorldCupPoolClient";
import { seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";
import { WORLD_CUP_2026_GROUPS } from "@/lib/world-cup-data";

export const viewport: Viewport = {
  themeColor: "#080d12",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export async function generateMetadata({ 
  params: { locale } 
}: { 
  params: { locale: string } 
}): Promise<Metadata> {
  try {
    const seoPackage = await seoApi.getMetadata('/quinielas/mundial-2026', locale);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[WorldCupPage] SEO Error:", error);
    const t = await getTranslations({ locale, namespace: 'common' });
    
    return {
      title: `Grupos y Quiniela Mundial 2026 | ${t('app.name')} Élite IA`,
      description: "Consulta los Grupos del Mundial 2026, resultados en vivo y participa en la quiniela más avanzada con IA. Vive la experiencia Dark Elite de Ozmar Sport con análisis institucional.",
      keywords: ["Grupos Mundial 2026", "Mundial 2026 Grupos", "Resultados Mundial 2026", "Quiniela Mundial", "World Cup Bracket", "Predicciones IA", "Ozmar Sport", "Fútbol"],
      openGraph: {
        title: "Mundial 2026: Grupos, Resultados y Quiniela Élite | Ozmar Sport",
        description: "Domina el análisis de los grupos del Mundial con nuestra tecnología de IA. Participa en el bracket institucional.",
        images: ["/og-world-cup.jpg"],
        type: "website"
      }
    };
  }
}

export default async function WorldCupPoolPage({ params: { locale } }: { params: { locale: string } }) {
  const seoPackage = await seoApi.getMetadata('/quinielas/mundial-2026', locale).catch(() => null);
  
  const jsonLd = seoPackage?.json_ld || [
    {
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      "name": "FIFA World Cup 2026 - Grupos y Quiniela Élite",
      "description": "Sistema institucional de predicciones, grupos y resultados para el Mundial 2026.",
      "startDate": "2026-06-11",
      "endDate": "2026-07-19",
      "organizer": {
        "@type": "Organization",
        "name": "Ozmar Sport"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Grupos Mundial 2026",
      "itemListElement": WORLD_CUP_2026_GROUPS.map((group, idx) => ({
        "@type": "ListItem",
        "position": idx + 1,
        "name": group.name,
        "description": `Equipos del ${group.name}: ${group.teams.map(t => t.name).join(", ")}`
      }))
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />
      
      {/* 
          SECCIÓN SEO ESTÁTICA (Invisible para usuarios con CSS, pero visible para Google)
          Esto ayuda a posicionar en búsquedas de "Grupos del Mundial" 
      */}
      <section className="sr-only" aria-hidden="true">
        <h1>Mundial 2026: Grupos, Resultados y Predicciones de Quiniela</h1>
        <p>Bienvenido a la plataforma líder en análisis del Mundial 2026. Aquí encontrarás la conformación de los grupos, resultados en tiempo real y comentarios de expertos impulsados por IA.</p>
        
        {WORLD_CUP_2026_GROUPS.map(group => (
          <article key={group.id}>
            <h2>{group.name} Mundial 2026</h2>
            <ul>
              {group.teams.map(team => (
                <li key={team.id}>{team.name} ({team.confederation})</li>
              ))}
            </ul>
          </article>
        ))}
        
        <article>
          <h2>Resultados del Mundial 2026</h2>
          <p>Sigue los resultados de la fase de grupos y el bracket final del mundial minuto a minuto con nuestro sistema Dark Elite.</p>
        </article>

        <article>
          <h2>Comentarios del Mundial 2026</h2>
          <p>Únete a la conversación. Nuestra comunidad y la IA analizan cada partido del mundial para darte la ventaja en tus predicciones.</p>
        </article>
      </section>

      <WorldCupPoolClient />
    </>
  );
}
