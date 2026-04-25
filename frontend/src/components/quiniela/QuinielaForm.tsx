'use client';

import { useState } from 'react';
import { Quiniela } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { quinielasApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Trophy, Clock, Send, Info, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface QuinielaFormProps {
  quiniela: Quiniela;
}

export default function QuinielaForm({ quiniela }: QuinielaFormProps) {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handlePick = (matchId: number, value: string) => {
    setPicks(prev => ({
      ...prev,
      [matchId.toString()]: value
    }));
  };

  const handleSubmit = async () => {
    const totalMatches = quiniela.matches?.length || 0;
    const currentPicks = Object.keys(picks).length;

    if (currentPicks < totalMatches) {
      setError(`Faltan ${totalMatches - currentPicks} selecciones por completar.`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await quinielasApi.submitPicks(quiniela.id, picks);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Error al enviar participación");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500">
         <div className="w-24 h-24 bg-[#1D9E75]/20 rounded-full flex items-center justify-center mb-8 border border-[#1D9E75]/30">
            <CheckCircle2 size={48} className="text-[#1D9E75]" />
         </div>
         <h2 className="text-5xl font-black font-bebas text-white uppercase tracking-tight mb-4">¡TODO LISTO, CAMPEÓN!</h2>
         <p className="text-slate-400 font-bold uppercase tracking-widest text-xs max-w-md mx-auto mb-10">
            Tu participación ha sido enviada a la bóveda. Podrás ver los resultados una vez finalice la jornada.
         </p>
         <Button 
           onClick={() => router.push('/dashboard/mis-quinielas')}
           className="bg-white text-slate-950 font-black font-bebas text-2xl px-12 py-6 rounded-2xl hover:bg-[#1D9E75] transition-all"
         >
           VOLVER A MIS QUINIELAS
         </Button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-10">
      {/* Left side: Header and Info */}
      <div className="lg:col-span-1">
        <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] sticky top-6 overflow-hidden">
           {/* Abstract background */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-[#1D9E75]/5 rounded-full blur-3xl" />
           
           <div className="w-16 h-16 bg-[#1D9E75] rounded-2xl flex items-center justify-center text-slate-950 mb-8 shadow-xl shadow-[#1D9E75]/20 relative z-10">
              <Trophy size={32} />
           </div>
           <h1 className="text-5xl font-black font-bebas text-white uppercase tracking-tighter leading-none mb-4 relative z-10">{quiniela.name}</h1>
           <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-10 leading-relaxed relative z-10">
             Jornada {quiniela.season_week} • Elige el resultado de cada partido para participar por el premio acumulado.
           </p>

           <div className="space-y-4 mb-10 relative z-10">
              <div className="flex items-center gap-4 p-5 bg-white/5 rounded-2xl border border-white/5">
                 <div className="w-10 h-10 bg-[#1D9E75]/10 rounded-xl flex items-center justify-center text-[#1D9E75]">
                    <Clock size={20} />
                 </div>
                 <div>
                    <p className="text-white font-black text-[10px] uppercase tracking-wider leading-tight">CIERRE DE QUINIELA</p>
                    <p className="text-slate-500 text-[11px] font-bold">
                       {quiniela.end_date ? new Date(quiniela.end_date).toLocaleString('es-ES', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'Pendiente'}
                    </p>
                 </div>
              </div>
              <div className="flex items-center gap-4 p-5 bg-white/5 rounded-2xl border border-white/5">
                 <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                    <Info size={20} />
                 </div>
                 <div>
                    <p className="text-white font-black text-[10px] uppercase tracking-wider leading-tight">REGLAS DE PUNTOS</p>
                    <p className="text-slate-500 text-[11px] font-bold">3 pts x acierto • 0 pts x fallo</p>
                 </div>
              </div>
           </div>

           {error && (
             <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl mb-6 animate-in fade-in slide-in-from-top-2">
                <p className="text-rose-500 text-[10px] font-black uppercase text-center">{error}</p>
             </div>
           )}

           <Button 
             onClick={handleSubmit}
             disabled={loading}
             className="w-full h-20 bg-[#1D9E75] hover:bg-[#1D9E75]/90 text-slate-950 font-black font-bebas text-3xl rounded-[1.5rem] transition-all shadow-2xl shadow-[#1D9E75]/30 flex items-center justify-center gap-4 group"
           >
             {loading ? <Loader2 className="animate-spin" size={28} /> : <>ENVIAR PICKS <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></>}
           </Button>
        </div>
      </div>

      {/* Right side: Matches List */}
      <div className="lg:col-span-2 space-y-6">
        {quiniela.matches?.map((qm, idx) => (
          <MatchRow 
            key={qm.id} 
            match={qm.match} 
            index={idx + 1} 
            selected={picks[qm.match_id.toString()]}
            onSelect={(val: string) => handlePick(qm.match_id, val)}
          />
        ))}
        
        {/* Placeholder for when no matches are found */}
        {(!quiniela.matches || quiniela.matches.length === 0) && (
          <div className="bg-white/5 border border-white/10 border-dashed rounded-[3rem] p-20 text-center">
             <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No hay partidos vinculados a esta quiniela.</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface MatchRowProps {
  match: any;
  index: number;
  selected: string | undefined;
  onSelect: (val: string) => void;
}

function MatchRow({ match, index, selected, onSelect }: MatchRowProps) {
  if (!match) return null;
  
  return (
    <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] hover:bg-white/[0.07] hover:border-white/20 transition-all group relative overflow-hidden">
       <div className="absolute top-0 left-0 w-1.5 h-full bg-[#1D9E75] opacity-0 group-hover:opacity-100 transition-all duration-500" />
       
       <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-8 flex-1 w-full">
             <div className="flex flex-col items-center justify-center">
                <span className="text-slate-700 font-black font-bebas text-3xl leading-none">#{index}</span>
                <span className="text-[8px] text-slate-800 font-black uppercase mt-1">PARTIDO</span>
             </div>
             
             <div className="flex items-center justify-between gap-4 flex-1">
                <div className="text-right flex-1">
                   <p className="text-2xl font-black font-bebas text-white uppercase tracking-tight group-hover:text-[#1D9E75] transition-colors">{match.home_team_name}</p>
                   <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">LOCAL</p>
                </div>
                
                <div className="flex flex-col items-center">
                   <div className="w-14 h-14 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center font-black text-slate-500 text-[10px] italic shadow-inner group-hover:border-[#1D9E75]/30 transition-colors">
                      VS
                   </div>
                   <p className="text-[8px] text-slate-600 font-bold mt-2">{match.competition_name}</p>
                </div>
                
                <div className="text-left flex-1">
                   <p className="text-2xl font-black font-bebas text-white uppercase tracking-tight group-hover:text-[#1D9E75] transition-colors">{match.away_team_name}</p>
                   <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">VISITA</p>
                </div>
             </div>
          </div>

          <div className="flex items-center gap-3 bg-black/40 p-2.5 rounded-[1.8rem] border border-white/5 shadow-2xl">
             <OptionButton 
               label="1" 
               active={selected === '1'} 
               onClick={() => onSelect('1')} 
               sub="LOCAL"
             />
             <OptionButton 
               label="X" 
               active={selected === 'X'} 
               onClick={() => onSelect('X')} 
               sub="EMPATE"
             />
             <OptionButton 
               label="2" 
               active={selected === '2'} 
               onClick={() => onSelect('2')} 
               sub="VISITA"
             />
          </div>
       </div>
    </div>
  );
}

interface OptionButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  sub: string;
}

function OptionButton({ label, active, onClick, sub }: OptionButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={`
        w-24 h-20 rounded-[1.2rem] flex flex-col items-center justify-center transition-all relative overflow-hidden group/opt
        ${active 
          ? 'bg-[#1D9E75] text-slate-950 shadow-lg shadow-[#1D9E75]/20' 
          : 'bg-white/5 text-slate-500 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10'
        }
      `}
    >
       <span className="text-3xl font-black font-bebas leading-none relative z-10">{label}</span>
       <span className="text-[8px] font-black uppercase tracking-widest mt-1 opacity-60 relative z-10">{sub}</span>
       
       {active && (
         <motion.div 
           layoutId="active-highlight"
           className="absolute inset-0 bg-[#1D9E75] -z-10"
           transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
         />
       )}
       
       {!active && (
         <div className="absolute inset-0 bg-white/0 group-hover/opt:bg-white/5 transition-colors -z-10" />
       )}
    </button>
  );
}
