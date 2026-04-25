'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, Rocket } from 'lucide-react';

export default function SuccessPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/dashboard');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 font-barlow">
      <div className="relative bg-white/5 border border-[#1D9E75]/30 rounded-[3rem] p-12 text-center max-w-md backdrop-blur-xl">
        <div className="flex justify-center mb-8">
          <div className="bg-[#1D9E75] text-slate-950 p-6 rounded-[2rem] animate-bounce">
            <CheckCircle2 size={48} strokeWidth={3} />
          </div>
        </div>

        <h1 className="text-4xl font-black font-bebas text-white uppercase tracking-tighter mb-4">
          ¡BIENVENIDO A LA <span className="text-[#1D9E75]">ÉLITE</span>!
        </h1>
        
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-8">
          Tu suscripción se ha procesado correctamente. Estamos activando tus credenciales VIP.
        </p>

        <div className="space-y-6">
          <div className="bg-white/5 rounded-2xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Loader2 className="text-[#1D9E75] animate-spin" size={20} />
              <span className="text-white font-bold text-sm tracking-wide uppercase">Activando Acceso Pro</span>
            </div>
            <span className="text-[#1D9E75] font-black font-bebas text-xl underline italic">ACTIVO</span>
          </div>

          <button 
            onClick={() => router.push('/dashboard')}
            className="w-full py-5 bg-[#1D9E75] text-slate-950 font-black font-bebas text-2xl rounded-2xl flex items-center justify-center gap-3 hover:scale-105 transition-all"
          >
            IR AL PANEL AHORA <Rocket size={24} />
          </button>

          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
            Redirigiendo automáticamente en {countdown} segundos...
          </p>
        </div>
      </div>
    </div>
  );
}
