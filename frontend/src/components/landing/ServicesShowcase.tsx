"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, BarChart3, Trophy, ChevronRight, Lock } from "lucide-react";
import Link from "next/link";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
  dashboard_path: string;
  is_premium: boolean;
}

export const ServicesShowcase = ({ services, audience, title }: { services: ServiceItem[], audience: string, title?: string }) => {
  const isGuest = audience === 'guests';
  
  const iconMap: any = {
    "Zap": <Zap size={40} className="text-[#1D9E75]" />,
    "BarChart3": <BarChart3 size={40} className="text-[#1D9E75]" />,
    "Trophy": <Trophy size={40} className="text-[#1D9E75]" />
  };

  return (
    <section id="servicios" className="py-24 bg-slate-950">
      <div className="container max-w-[1400px] mx-auto px-6">
        <div className="text-center mb-20 space-y-4">
          <h2 className="text-6xl md:text-8xl font-black font-bebas text-white leading-none uppercase">
            {title || "SERVICIOS ÉLITE"}
          </h2>
          <p className="text-slate-500 font-barlow tracking-widest font-bold uppercase text-sm">
            Herramientas profesionales para analistas deportivos
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <Card key={service.id} className="relative group bg-slate-900 border-slate-800 p-10 rounded-[2.5rem] overflow-hidden hover:border-[#1D9E75]/50 transition-all">
              <div className="relative z-10 space-y-8">
                <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  {iconMap[service.icon] || <Zap size={40} />}
                </div>

                <div className="space-y-4">
                   <div className="flex items-center gap-3">
                      <h3 className="text-3xl font-black font-bebas text-white">{service.title}</h3>
                      {service.is_premium && isGuest && (
                        <Badge className="bg-amber-500 text-slate-950 font-black text-[9px]">PREMIUM</Badge>
                      )}
                   </div>
                   <p className="text-slate-400 font-medium leading-relaxed">
                      {service.description}
                   </p>
                </div>

                <ul className="space-y-3">
                  {service.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-xs font-black uppercase text-slate-500 tracking-widest">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#1D9E75]" />
                       {feature}
                    </li>
                  ))}
                </ul>

                <Link 
                  href={isGuest ? `/register?next=${service.dashboard_path}` : service.dashboard_path}
                  className={`w-full h-16 flex items-center justify-center gap-3 font-black text-xs uppercase tracking-[0.2em] transition-all rounded-2xl ${
                    isGuest && service.is_premium 
                    ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' 
                    : 'bg-[#1D9E75] text-white hover:bg-white hover:text-slate-950'
                  }`}
                >
                  {isGuest && service.is_premium && <Lock size={14} />}
                  {isGuest ? "REGÍSTRATE PARA ACCEDER" : "IR AL DASHBOARD"}
                  <ChevronRight size={14} />
                </Link>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#1D9E75]/5 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-[#1D9E75]/10 transition-all" />
            </Card>
          ))}
        </div>

        {isGuest && (
          <div className="mt-20 text-center space-y-6">
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">
              ¿Necesitas un plan a medida para tu equipo?
            </p>
            <Link href="https://t.me/ozmar_sports_bot" className="text-[#1D9E75] font-black uppercase tracking-widest text-xs border-b-2 border-[#1D9E75] pb-1 hover:text-white hover:border-white transition-all">
              Contactar Soporte VIP →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
