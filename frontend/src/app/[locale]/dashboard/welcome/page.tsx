"use client";

import { useAuthStore } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CheckCircle2, MessageSquare, Trophy, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";

export default function WelcomePage() {
  const user = useAuthStore((state) => state.user);
  const [step, setStep] = useState(1);

  useEffect(() => {
    // Lanzar confetti al cargar si es nuevo registro
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#10b981', '#f59e0b']
    });
  }, []);

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden relative">
      {/* Background Gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-2xl w-full text-center space-y-12 animate-fade-in">
        <div className="space-y-4">
          <div className="mx-auto w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center animate-bounce">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase">
            ¡BIENVENIDO A <br /> LA <span className="text-primary italic">ÉLITE</span>, {user?.username?.toUpperCase()}!
          </h1>
          <p className="text-muted-foreground text-lg font-medium">Estás a 3 pasos de revolucionar tu forma de analizar el fútbol.</p>
        </div>

        <div className="grid gap-6">
          {/* Step 1 */}
          <div className={`p-6 rounded-3xl border transition-all duration-500 ${step === 1 ? "bg-card border-primary shadow-xl scale-105" : "bg-muted/10 border-white/5 opacity-50"}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${step === 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>1</div>
              <div className="text-left">
                <h3 className="font-black tracking-tight uppercase">Vincular Telegram</h3>
                <p className="text-sm text-muted-foreground">Recibe alertas +EV y análisis en tiempo real.</p>
              </div>
              {step === 1 && (
                <Button size="sm" className="ml-auto rounded-full font-black border-2" variant="outline" asChild>
                   <Link href="/dashboard/settings/telegram">CONFIGURAR</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Step 2 */}
          <div className={`p-6 rounded-3xl border transition-all duration-500 ${step === 2 ? "bg-card border-primary shadow-xl scale-105" : "bg-muted/10 border-white/5 opacity-50"}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${step === 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>2</div>
              <div className="text-left">
                <h3 className="font-black tracking-tight uppercase">Explorar Predicciones</h3>
                <p className="text-sm text-muted-foreground">Mira los picks de la IA para los partidos de hoy.</p>
              </div>
              {step === 2 && (
                <Button size="sm" className="ml-auto rounded-full font-black border-2" variant="outline" asChild>
                   <Link href="/dashboard/predictions">VER HOY</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Step 3 */}
          <div className={`p-6 rounded-3xl border transition-all duration-500 ${step === 3 ? "bg-card border-primary shadow-xl scale-105" : "bg-muted/10 border-white/5 opacity-50"}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${step === 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>3</div>
              <div className="text-left">
                <h3 className="font-black tracking-tight uppercase">Activar Plan Pro</h3>
                <p className="text-sm text-muted-foreground">Desbloquea el análisis profundo y el xG ilimitado.</p>
              </div>
              {step === 3 && (
                <Button size="sm" className="ml-auto rounded-full font-black border-2" variant="outline" asChild>
                   <Link href="/dashboard/billing">MEJORAR</Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8">
           <Button size="lg" className="h-16 px-12 rounded-full font-black text-xl shadow-2xl shadow-primary/20 group" asChild>
                <Link href="/dashboard">
                    IR AL DASHBOARD
                    <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
           </Button>
        </div>
      </div>
    </main>
  );
}
