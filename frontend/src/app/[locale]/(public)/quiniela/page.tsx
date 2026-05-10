import { Metadata } from "next";
import { seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";
import { QuinielaClient } from "./QuinielaClient";

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = params;
  try {
    const seoPackage = await seoApi.getMetadata("/quiniela", locale);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[QuinielaPage] SEO Error:", error);
    return {
      title: "Quiniela IA | Ozmar Sport",
      description: "Predice resultados con el respaldo de nuestro motor estadístico Dixon-Coles y compite por la gloria.",
    };
  }
}

export default async function QuinielaPage({ params }: Props) {
  const { locale } = params;
  const seoPackage = await seoApi.getMetadata("/quiniela", locale).catch(() => null);

  return (
    <>
      {seoPackage?.json_ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={getJsonLdScript(seoPackage.json_ld) || { __html: "" }}
        />
      )}
      <QuinielaClient />
    </>
  );
}
