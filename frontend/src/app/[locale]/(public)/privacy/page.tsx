import React from "react";
import { Metadata } from "next";
import { generateSeo } from "@/lib/seo";

export const metadata: Metadata = generateSeo({
  title: "Política de Privacidad | Ozmar Sport",
  description: "Consulta cómo gestionamos y protegemos tus datos en Ozmar Sport.",
  url: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="bg-slate-950 pt-[160px] pb-24 px-6 relative">
        <div className="container max-w-[1200px] mx-auto relative z-10">
          <h1 className="text-6xl md:text-8xl font-black font-bebas text-white uppercase tracking-tighter mb-6">
            POLÍTICA DE <span className="text-emerald-500">PRIVACIDAD</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Última actualización: Mayo 2026</p>
        </div>
      </section>

      <section className="py-24 px-6 bg-white">
        <div className="container max-w-[800px] mx-auto">
          <div className="prose prose-slate max-w-none space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl font-black font-bebas text-slate-900 uppercase tracking-tight">1. Recopilación de Información</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Recopilamos información personal que nos proporcionas directamente, como tu nombre, correo electrónico y preferencias de usuario cuando te registras en nuestra plataforma.
              </p>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-3xl font-black font-bebas text-slate-900 uppercase tracking-tight">2. Uso de los Datos</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Utilizamos tu información para personalizar tu experiencia, enviarte notificaciones sobre predicciones y mejorar nuestros algoritmos de análisis. No compartimos tus datos personales con terceros para fines comerciales.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl font-black font-bebas text-slate-900 uppercase tracking-tight">3. Seguridad</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Implementamos protocolos de seguridad de nivel industrial, incluyendo cifrado RSA-4096 y SHA-512, para proteger tu información contra accesos no autorizados.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl font-black font-bebas text-slate-900 uppercase tracking-tight">4. Cookies</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Utilizamos cookies para mantener tu sesión activa y recordar tus preferencias de idioma. Puedes gestionar el uso de cookies en la configuración de tu navegador.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
