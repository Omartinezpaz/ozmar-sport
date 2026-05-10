import React from "react";
import { Metadata } from "next";
import { generateSeo } from "@/lib/seo";
import { Mail, MessageSquare, Send } from "lucide-react";

export const metadata: Metadata = generateSeo({
  title: "Contacto | Ozmar Sport",
  description: "¿Tienes dudas o sugerencias? Ponte en contacto con el equipo de Ozmar Sport.",
  url: "/contact",
});

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="bg-slate-950 pt-[160px] pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1D9E7522,transparent_60%)]" />
        <div className="container max-w-[1200px] mx-auto relative z-10 text-center">
          <h1 className="text-6xl md:text-8xl font-black font-bebas text-white uppercase tracking-tighter mb-6">
            ESTAMOS EN <span className="text-emerald-500">CONTACTO</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] max-w-2xl mx-auto">
            Soporte técnico • Consultas comerciales • Alianzas estratégicas
          </p>
        </div>
      </section>

      <section className="py-24 px-6 bg-white">
        <div className="container max-w-[1000px] mx-auto">
          <div className="grid md:grid-cols-2 gap-16">
            <div className="space-y-12">
              <div className="space-y-6">
                <h2 className="text-4xl font-black font-bebas text-slate-900 uppercase tracking-tight">Canales Directos</h2>
                <p className="text-slate-600 font-medium">Nuestro equipo de soporte está disponible de lunes a viernes para ayudarte con cualquier duda técnica sobre la plataforma.</p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-6 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 group hover:border-emerald-500/30 transition-all">
                  <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-emerald-500">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h3 className="font-black font-bebas text-xl text-slate-900 uppercase tracking-widest">Email</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">soporte@ozmar-sport.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 group hover:border-emerald-500/30 transition-all">
                  <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-emerald-500">
                    <MessageSquare size={24} />
                  </div>
                  <div>
                    <h3 className="font-black font-bebas text-xl text-slate-900 uppercase tracking-widest">Soporte Chat</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Disponible para usuarios Élite</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-12 rounded-[4rem] text-white space-y-8 shadow-2xl">
              <h2 className="text-3xl font-black font-bebas uppercase tracking-widest">Envíanos un Mensaje</h2>
              <form className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 ml-4">Nombre Completo</label>
                  <input type="text" className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl px-6 font-bold text-sm focus:border-emerald-500 outline-none transition-all" placeholder="TU NOMBRE..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 ml-4">Correo Electrónico</label>
                  <input type="email" className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl px-6 font-bold text-sm focus:border-emerald-500 outline-none transition-all" placeholder="TU@EMAIL.COM..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 ml-4">Mensaje</label>
                  <textarea className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-6 font-bold text-sm focus:border-emerald-500 outline-none transition-all resize-none" placeholder="¿EN QUÉ PODEMOS AYUDARTE?..." />
                </div>
                <button type="submit" className="w-full h-16 bg-emerald-500 text-slate-950 font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-4 group">
                  ENVIAR MENSAJE
                  <Send size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
