"use client";

import { Check, Zap, Star, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const PLANES = [
  {
    name: "Gratis",
    price: "0",
    features: ["3 Quinielas al día", "Predicciones básicas", "Telegram Bot básico", "Badges iniciales"],
    cta: "Empezar ya",
    popular: false,
  },
  {
    name: "Pro",
    price: "9.99",
    features: ["Quinielas ilimitadas", "Predicciones IA Premium", "Telegram VIP", "Soporte 24/7", "Badge Pro Exclusivo"],
    cta: "Suscribirse Pro",
    popular: true,
  },
  {
    name: "Expert",
    price: "19.99",
    features: ["Todo lo de Pro", "API Access", "Alertas en tiempo real", "Análisis de cuotas", "Sin publicidad"],
    cta: "Ser Experto",
    popular: false,
  },
];

export function PricingTable() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto p-4">
      {PLANES.map((plan) => (
        <div key={plan.name} className={cn(
          "glass rounded-3xl p-8 border flex flex-col space-y-6 transition-all duration-300 hover:scale-[1.02]",
          plan.popular ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10 relative" : "border-white/10"
        )}>
          {plan.popular && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black uppercase px-4 py-1.5 rounded-full tracking-widest shadow-lg">
              Más Popular
            </div>
          )}
          
          <div className="space-y-2">
            <h3 className="text-2xl font-bold">{plan.name}</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black">${plan.price}</span>
              <span className="text-muted-foreground">/mes</span>
            </div>
          </div>

          <div className="space-y-4 flex-1">
            {plan.features.map((f) => (
              <div key={f} className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <Check className="w-3 h-3" />
                </div>
                {f}
              </div>
            ))}
          </div>

          <button className={cn(
            "w-full py-4 rounded-2xl font-bold transition-all shadow-lg",
            plan.popular ? "bg-primary text-white hover:bg-primary/90" : "bg-white/5 hover:bg-white/10"
          )}>
            {plan.cta}
          </button>
        </div>
      ))}
    </div>
  );
}
