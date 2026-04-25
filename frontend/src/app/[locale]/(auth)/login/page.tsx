"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from "@/hooks/useAuth";

export default function LoginPage() {
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const user = useAuthStore((state) => state.user);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Si ya está logueado, redirigir
    if (user) {
      const redirect = searchParams.get('callbackUrl') || '/dashboard';
      router.push(redirect);
    }
  }, [user, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      // Login attempt

      await login(email, password);
      // Login success

      const redirect = searchParams.get('callbackUrl') || '/dashboard';
      // Redirecting

      
      // Intentar primero con el router de Next.js
      router.push(redirect);
      
      // Fallback: si después de 500ms no ha cambiado de página, forzar con window.location
      setTimeout(() => {
        if (window.location.pathname.includes('/login')) {
          console.log("DEBUG: Router.push parece haber fallado, forzando window.location");
          window.location.href = redirect;
        }
      }, 500);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        // Handle FastAPI validation errors (list of objects)
        setError(detail[0]?.msg || 'Error de validación en los campos');
      } else {
        // Handle standard string errors
        setError(typeof detail === 'string' ? detail : 'Credenciales inválidas o error en el servidor');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 font-barlow p-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#1D9E75]/10 rounded-full blur-[120px] -mr-64 -mt-64" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -ml-64 -mb-64" />

      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-[2.5rem] p-10 backdrop-blur-xl relative z-10 shadow-2xl">
        <div className="text-center mb-10">
          <h2 className="text-5xl font-black font-bebas text-white uppercase leading-none tracking-tighter">
             ACCESO <br /><span className="text-[#1D9E75]">ELITE PRO</span>
          </h2>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-4">Analítica Avanzada & Picks VIP</p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-bold uppercase tracking-widest p-4 rounded-xl mb-6 text-center animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Email o Usuario</label>
            <input 
              type="text" 
              placeholder="Ej: oscar@ozmar.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold focus:ring-2 focus:ring-[#1D9E75] outline-none transition-all placeholder:text-slate-700" 
              required 
              autoComplete="username"
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Contraseña</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold focus:ring-2 focus:ring-[#1D9E75] outline-none transition-all placeholder:text-slate-700" 
              required 
              autoComplete="current-password"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-5 bg-[#1D9E75] hover:bg-[#168562] text-slate-950 font-black font-bebas text-2xl rounded-2xl transition-all shadow-lg shadow-[#1D9E75]/20 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-tight"
          >
            {isLoading ? 'AUTENTICANDO...' : 'INICIAR SESIÓN →'}
          </button>
        </form>

        <div className="mt-8 text-center space-y-4">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">
            ¿No tienes cuenta? <Link href="/#registro" className="text-[#1D9E75] hover:underline">Regístrate gratis</Link>
          </p>
          <button className="text-slate-600 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
            ¿Olvidaste tu contraseña?
          </button>
        </div>
      </div>
    </div>
  );
}
