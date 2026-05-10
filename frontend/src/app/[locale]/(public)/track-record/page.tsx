import { Metadata } from "next";
import { generateSeo, generateBreadcrumbSchema } from "@/lib/seo";
import { TrackRecordClient } from "./TrackRecordClient";

import { seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  try {
    const seoPackage = await seoApi.getMetadata('/track-record', locale);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[TrackRecordPage] SEO Error:", error);
    return generateSeo({
      title: "Auditoría de Resultados y Track Record IA | Ozmar Sport",
      description: "Transparencia total en nuestras predicciones deportivas. Consulta el historial de aciertos, ROI y rendimiento de nuestro algoritmo de IA.",
      url: "/track-record",
      type: "website"
    });
  }
}

export default async function TrackRecordPage({ params: { locale } }: { params: { locale: string } }) {
  const seoPackage = await seoApi.getMetadata('/track-record', locale).catch(() => null);

  const jsonLd = seoPackage?.json_ld || [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Track Record y Auditoría IA - Ozmar Sport",
    "description": "Historial verificado de predicciones deportivas generadas por Inteligencia Artificial.",
    "breadcrumb": generateBreadcrumbSchema([
      { name: "Inicio", item: "/" },
      { name: "Track Record", item: "/track-record" }
    ])
  }];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />
      <TrackRecordClient />
    </>
  );
}
