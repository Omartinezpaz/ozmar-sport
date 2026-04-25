import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import QuinielaActivityTable from '@/components/dashboard/QuinielaActivityTable';
import { api as apiClient } from '@/lib/api';
import JoinQuinielaButton from '@/components/quiniela/JoinQuinielaButton';
import Link from 'next/link';
import { Trophy, ArrowRight } from 'lucide-react';

export default async function QuinielasPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('ozmar_auth_token')?.value;
  
  // En desarrollo permitimos acceso si no hay token (para visualización) o redirigimos
  // Pero para flujo real:
  if (!token) {
    // redirect('/login?redirect=/dashboard/quinielas');
  }

  let entries: any[] = [];
  try {
    const { data: response } = await apiClient.get('/quinielas/user/entries', {
      headers: { Authorization: `Bearer ${token}` },
    });
    entries = response.data || response; // En FastAPI a veces el wrap 'data' ya viene manejado
  } catch (err) {
    console.error("Error fetching entries:", err);
  }

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/5 border border-white/10 p-10 rounded-[2.5rem] relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-5xl font-black font-bebas text-white uppercase tracking-tighter">Mis <span className="text-[#1D9E75]">Quinielas</span> 📝</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">Historial de participaciones, puntos y posicionamiento élite.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 relative z-10">
          <JoinQuinielaButton />
          <button className="px-8 py-4 bg-white text-slate-950 hover:bg-[#1D9E75] transition-all font-black font-bebas text-2xl rounded-2xl shadow-xl shadow-white/5">
            CALENDARIO
          </button>
        </div>
        
        {/* Background glow */}
        <div className="absolute top-[-50%] right-[-10%] w-80 h-80 bg-[#1D9E75]/10 rounded-full blur-[100px] pointer-events-none" />
      </header>

      {entries.length === 0 ? (
        <div className="bg-white/5 border border-white/10 border-dashed rounded-[3rem] p-24 text-center backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#1D9E75]/5 rounded-full blur-[120px] -z-10" />
          <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-white/10">
            <span className="text-5xl grayscale opacity-30">🎫</span>
          </div>
          <h3 className="text-3xl font-black text-white mb-3 font-bebas tracking-tight uppercase">AÚN NO HAS ENTRADO AL JUEGO</h3>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] max-w-sm mx-auto mb-10 leading-loose">
            Las quinielas se abren cada jornada. Suscríbete a las notificaciones para asegurar tu lugar en la próxima bóveda.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <button className="px-10 py-5 bg-white text-slate-950 font-black font-bebas text-xl rounded-2xl hover:bg-[#1D9E75] transition-all">
                SOLICITAR ALERTAS
             </button>
             <button className="px-10 py-5 bg-white/5 border border-white/10 text-white font-black font-bebas text-xl rounded-2xl hover:bg-white/10 transition-all text-sm">
                REGLAS DEL JUEGO
             </button>
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
           <QuinielaActivityTable entries={entries} />
        </div>
      )}

      {/* Sección de Quinielas Globales / Abiertas */}
      <ActiveQuinielasSection token={token} />
    </div>
  );
}

async function ActiveQuinielasSection({ token }: { token?: string }) {
  let activeQuinielas: any[] = [];
  try {
    const { data: response } = await apiClient.get('/quinielas/active', {
      headers: { Authorization: `Bearer ${token}` },
    });
    activeQuinielas = response.data || [];
  } catch (err) {
    console.error("Error fetching active quinielas:", err);
  }

  if (activeQuinielas.length === 0) return null;

  return (
    <section className="pt-20 space-y-8">
      <div className="flex items-center gap-4">
         <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-[#1D9E75] border border-white/10">
            <Trophy size={20} />
         </div>
         <div>
            <h2 className="text-3xl font-black font-bebas text-white uppercase tracking-tight">Quinielas <span className="text-[#1D9E75]">Globales</span> 🌎</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-1">Pools abiertos para toda la comunidad OZMAR.</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeQuinielas.map((q: any) => (
          <div key={q.id} className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] hover:bg-white/[0.08] hover:border-[#1D9E75]/30 transition-all group">
             <div className="flex items-center justify-between mb-6">
                <span className="px-3 py-1 bg-[#1D9E75]/10 text-[#1D9E75] text-[9px] font-black uppercase rounded-lg">ABIERTA</span>
                <span className="text-slate-600 font-black font-bebas text-xl">#{q.id}</span>
             </div>
             
             <h3 className="text-2xl font-black font-bebas text-white uppercase tracking-tight mb-2 group-hover:text-[#1D9E75] transition-colors">{q.name}</h3>
             <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-8">Semana {q.season_week} • {q.matches_count || 10} PARTIDOS</p>
             
             <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div>
                   <p className="text-slate-600 text-[8px] font-black uppercase tracking-widest">BOLSA DE PREMIOS</p>
                   <p className="text-white font-black font-bebas text-xl">{q.prize_pool || 'HONOR'}</p>
                </div>
                <Link 
                  href={`/dashboard/quinielas/${q.id}`}
                  className="w-12 h-12 bg-white text-slate-950 rounded-xl flex items-center justify-center hover:bg-[#1D9E75] transition-all group-hover:scale-110"
                >
                  <ArrowRight size={20} />
                </Link>
             </div>
          </div>
        ))}
      </div>
    </section>
  );
}
