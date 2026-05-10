import { Metadata } from "next";
import { seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";
import { LigasClient } from "./LigasClient";

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = params;
  try {
    const seoPackage = await seoApi.getMetadata("/ligas", locale);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[LigasPage] SEO Error:", error);
    return {
      title: "Ligas y Competiciones | Ozmar Sport",
      description: "Explora las estadísticas más profundas y predicciones IA de las mejores competiciones del mundo.",
    };
  }
}

export default async function LigasPage({ params }: Props) {
  const { locale } = params;
  const seoPackage = await seoApi.getMetadata("/ligas", locale).catch(() => null);

  return (
    <>
      {seoPackage?.json_ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={getJsonLdScript(seoPackage.json_ld) || { __html: "" }}
        />
      )}
      <LigasClient />
    </>
  );
}
