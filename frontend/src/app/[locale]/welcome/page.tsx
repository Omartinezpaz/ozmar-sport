"use client";

import React, { useEffect, useState } from "react";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star, Shield, Zap, Bell, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";

export default function WelcomePage() {
  const { width, height } = useWindowSize();
  const [step, setStep] = useState(1);
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    // Si no hay usuario, redirigir a login
    if (!user && step === 1) {
      // router.push("/login");
    }
  }, [user, router, step]);

  const steps = [
    {
      id: 1,
      title: "BIENVENIDO A LA ÉLITE",
      subtitle: "Tu cuenta ha sido creada con éxito. Estás a un paso de revolucionar tus apuestas.",
      icon: <Star className="w-16 h-16 text-[#1D9E75]" />,
      color: "bg-slate-950",
    },
    {
      id: 2,
      title: "ACTIVA TU VENTAJA",
      subtitle: "Configura tus alertas para recibir Value Bets de nuestra IA antes que nadie.",
      icon: <Bell className="w-16 h-16 text-[#1D9E75]" />,
      color: "bg-[#1D9E75]",
    },
    {
      id: 3,
      title: "TODO LISTO",
      subtitle: "Accede ahora a tu dashboard y empieza a ganar con datos, no con suerte.",
      icon: <Zap className="w-16 h-16 text-[#1D9E75]" />,
      color: "bg-slate-900",
    }
  ];

  const currentStep = steps[step - 1];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 overflow-hidden relative">
      <Confetti width={width} height={height} numberOfPieces={step === 1 ? 200 : 0} recycle={false} colors={["#1D9E75", "#0F172A", "#FFFFFF"]} />
      
      <div className="max-w-4xl w-full">
        <div className="bg-white border-4 border-slate-950 rounded-[3rem] shadow-[20px_20px_0px_#00000010] overflow-hidden flex flex-col md:flex-row">
          
          {/* Lado Izquierdo: Visual */}
          <div className={`p-12 md:w-2/5 flex flex-col items-center justify-center text-center transition-colors duration-500 ${currentStep.color}`}>
            <div className="animate-bounce-slow">
              {currentStep.icon}
            </div>
            <div className="mt-8 flex gap-2">
              {[1, 2, 3].map((s) => (
                <div key={s} className={`w-3 h-3 rounded-full ${s === step ? 'bg-[#1D9E75] w-8' : 'bg-slate-700'} transition-all duration-300`} />
              ))}
            </div>
          </div>

          {/* Lado Derecho: Contenido */}
          <div className="p-12 md:w-3/5 flex flex-col justify-between">
            <div className="space-y-6">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1D9E75]">Paso 0{step} de 03</span>
              <h1 className="text-6xl font-black font-bebas uppercase leading-none text-slate-950">
                {currentStep.title}
              </h1>
              <p className="text-slate-500 font-medium text-lg leading-relaxed">
                {currentStep.subtitle}
              </p>

              {step === 1 && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl flex items-start gap-3">
                    <Shield className="w-5 h-5 text-[#1D9E75] shrink-0" />
                    <p className="text-[10px] font-bold uppercase text-slate-500">Datos Auditados</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1D9E75] shrink-0" />
                    <p className="text-[10px] font-bold uppercase text-slate-500">IA en Tiempo Real</p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-12">
               <Button 
                onClick={() => {
                  if (step < 3) setStep(step + 1);
                  else router.push("/dashboard");
                }}
                className="w-full h-20 bg-slate-950 hover:bg-[#1D9E75] text-white hover:text-slate-950 rounded-[1.5rem] text-2xl font-black font-bebas tracking-widest transition-all group"
               >
                 {step < 3 ? "SIGUIENTE" : "ENTRAR AL PANEL"} <ArrowRight className="ml-4 group-hover:translate-x-2 transition-transform" />
               </Button>
            </div>
          </div>
        </div>

        <p className="text-center mt-12 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
          OZMAR SPORTS - INTELIGENCIA DEPORTIVA AVANZADA
        </p>
      </div>

      <style jsx global>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
