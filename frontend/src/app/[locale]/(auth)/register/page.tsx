import { RegisterForm } from "@/components/auth/RegisterForm";
import { Zap } from "lucide-react";

export const metadata = {
  title: "Registro V.I.P. | Ozmar Sport",
  description: "Crea tu cuenta en la plataforma de inteligencia deportiva definitiva.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-background relative flex items-center justify-center p-4 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                <Zap className="w-3 h-3 fill-primary" />
                <span>Conversión Garantizada</span>
            </div>
            <h1 className="text-4xl font-black tracking-tighter uppercase leading-none">
                OZMAR <span className="text-primary italic">SPORT</span>
            </h1>
        </div>

        <RegisterForm />

        <p className="text-center text-[10px] text-muted-foreground/60 font-black uppercase tracking-[0.2em] px-8">
            Al registrarte aceptas nuestros Términos de Servicio y Política de Privacidad. 
            Ozmar Sport utiliza cifrado de grado militar para proteger tus datos.
        </p>
      </div>
    </main>
  );
}
