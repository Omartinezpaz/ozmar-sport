'use client';

import React from 'react';
import Link from 'next/link';
import { Twitter, Facebook, Linkedin, Info } from 'lucide-react';
import { OzmarIcon } from './OzmarIcon';
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useLocale } from "@/hooks/useTranslations";

export function Footer() {
  const { locale } = useLocale();

  // Helper to prefix paths with locale
  const getLocalizedPath = (path: string) => {
    if (path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `/${locale}${cleanPath === '/' ? '' : cleanPath}`;
  };

  return (
    <footer className="bg-[#111] text-white py-20 mt-32">
      <div className="container max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
          
          {/* Brand & Mission */}
          <div className="col-span-1 md:col-span-1 space-y-8">
            <div className="flex items-center gap-4">
              <h2 className="font-bebas text-4xl tracking-tighter">OZMAR <span className="text-primary italic">SPORT</span></h2>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              Ozmar Sport es tu mejor fuente de recursos para estadísticas como goles, Más de 2.5/Menos de 2.5, Descanso/Final, estadísticas en directo y mucho más. Si tienes alguna pregunta o feedback, no dudes en contactarnos.
            </p>
          </div>

          {/* Stats Links */}
          <div className="space-y-8">
            <h3 className="font-black font-bebas text-2xl tracking-widest text-slate-100 uppercase">Estadísticas</h3>
            <ul className="space-y-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
              <li><Link href={getLocalizedPath("/predicciones")} className="hover:text-primary transition-colors">Más de / Menos de Goles</Link></li>
              <li><Link href={getLocalizedPath("/predicciones")} className="hover:text-primary transition-colors">Estadísticas BTTS</Link></li>
              <li><Link href={getLocalizedPath("/predicciones")} className="hover:text-primary transition-colors">Estadísticas de Córners</Link></li>
              <li><Link href={getLocalizedPath("/predicciones")} className="hover:text-primary transition-colors">Marcador Correcto</Link></li>
            </ul>
          </div>

          {/* More Links */}
          <div className="space-y-8">
            <h3 className="font-black font-bebas text-2xl tracking-widest text-slate-100 uppercase">Más</h3>
            <ul className="space-y-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
              <li><Link href={getLocalizedPath("/partidos")} className="hover:text-primary transition-colors">Resultados de Ayer</Link></li>
              <li><Link href={getLocalizedPath("/partidos")} className="hover:text-primary transition-colors">Partidos de Mañana</Link></li>
              <li><Link href={getLocalizedPath("/dashboard")} className="hover:text-primary transition-colors">API de Datos IA (JSON)</Link></li>
              <li><Link href={getLocalizedPath("/predicciones")} className="hover:text-primary transition-colors">Predicciones</Link></li>
            </ul>
          </div>

          {/* Social & Legal */}
          <div className="space-y-8">
            <h3 className="font-black font-bebas text-2xl tracking-widest text-slate-100 uppercase">Síguenos</h3>
            <div className="flex gap-4">
               <button className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-primary transition-all group">
                  <Twitter size={18} className="text-slate-400 group-hover:text-white" />
               </button>
               <button className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-primary transition-all group">
                  <Facebook size={18} className="text-slate-400 group-hover:text-white" />
               </button>
               <button className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-primary transition-all group">
                  <Linkedin size={18} className="text-slate-400 group-hover:text-white" />
               </button>
            </div>
            <div className="pt-8 border-t border-white/5">
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-4">Datos proporcionados por</p>
               <div className="flex items-center gap-4 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer">
                  <div className="bg-white/10 px-3 py-1 rounded">
                     <span className="font-black text-xs text-white uppercase tracking-tighter">THE SPORTS</span>
                  </div>
               </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            © Ozmar Sport - Creado con Amor para el Deporte Rey
          </p>
          <div className="flex gap-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <Link href={getLocalizedPath("/contact")} className="hover:text-white">Contáctanos</Link>
            <Link href={getLocalizedPath("/about")} className="hover:text-white">Sobre Nosotros</Link>
            <Link href={getLocalizedPath("/help")} className="hover:text-white">Ayuda</Link>
            <Link href={getLocalizedPath("/privacy")} className="hover:text-white">Política de Privacidad</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

