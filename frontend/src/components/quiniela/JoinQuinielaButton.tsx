'use client';

import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter,
  DialogTrigger 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { quinielasApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Loader2, Ticket } from 'lucide-react';

export default function JoinQuinielaButton() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundQuiniela, setFoundQuiniela] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleSearch = async () => {
    if (code.length < 3) return; // Permitir códigos cortos si es necesario, pero usualmente 6
    setLoading(true);
    setError(null);
    try {
      const data = await quinielasApi.getByCode(code);
      setFoundQuiniela(data);
    } catch (err: any) {
      console.error("Error searching quiniela:", err);
      setError(err.response?.data?.detail || 'Código no válido o quiniela no encontrada');
      setFoundQuiniela(null);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = () => {
    if (foundQuiniela) {
      setOpen(false);
      router.push(`/dashboard/quinielas/${foundQuiniela.id}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="relative z-10 px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black font-bebas text-2xl rounded-2xl transition-all flex items-center gap-3 group">
          <Ticket size={24} className="text-[#1D9E75] group-hover:rotate-12 transition-transform" />
          <span>UNIRSE CON CÓDIGO</span>
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#0f172a] border-white/10 text-white sm:max-w-md rounded-[2rem] overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#1D9E75] to-transparent opacity-50" />
        
        <DialogHeader>
          <DialogTitle className="text-4xl font-black font-bebas uppercase tracking-tight">
            Ingresa tu <span className="text-[#1D9E75]">Código</span>
          </DialogTitle>
          <DialogDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
            Las quinielas privadas requieren un código de acceso para participar.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-8 space-y-6">
          <div className="relative">
            <Input 
              placeholder="EJ: OZMAR7" 
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="bg-white/5 border-white/10 h-20 text-3xl font-black font-bebas tracking-[0.4em] text-center focus:border-[#1D9E75] focus:ring-[#1D9E75]/20 rounded-2xl placeholder:opacity-20 uppercase"
              maxLength={10}
              onKeyDown={(e) => e.key === 'Enter' && !foundQuiniela && handleSearch()}
            />
            {loading && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Loader2 className="animate-spin text-[#1D9E75]" size={24} />
              </div>
            )}
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
               <p className="text-rose-500 text-[10px] font-black uppercase text-center">{error}</p>
            </div>
          )}

          {foundQuiniela && (
            <div className="bg-[#1D9E75]/10 border border-[#1D9E75]/20 p-6 rounded-2xl animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Ticket size={64} />
               </div>
               <p className="text-[#1D9E75] text-[10px] font-black uppercase tracking-widest mb-1 relative z-10">QUINIELA ENCONTRADA</p>
               <h4 className="text-3xl font-black font-bebas uppercase text-white relative z-10">{foundQuiniela.name}</h4>
               <div className="flex items-center gap-3 mt-2 relative z-10">
                  <span className="px-2 py-0.5 bg-white/5 rounded text-[9px] font-black text-slate-400 uppercase">Semana {foundQuiniela.season_week}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${foundQuiniela.status === 'open' ? 'bg-[#1D9E75]/20 text-[#1D9E75]' : 'bg-rose-500/20 text-rose-500'}`}>
                    {foundQuiniela.status === 'open' ? 'ABIERTA' : 'CERRADA'}
                  </span>
               </div>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-center flex-col gap-3 pb-4">
          {!foundQuiniela ? (
            <Button 
              onClick={handleSearch}
              disabled={code.length < 3 || loading}
              className="w-full h-16 bg-white text-slate-950 hover:bg-[#1D9E75] font-black font-bebas text-2xl rounded-2xl transition-all group"
            >
              BUSCAR QUINIELA <Search size={20} className="ml-2 group-hover:scale-110 transition-transform" />
            </Button>
          ) : (
            <Button 
              onClick={handleJoin}
              disabled={foundQuiniela.status !== 'open'}
              className="w-full h-16 bg-[#1D9E75] text-slate-950 hover:scale-105 font-black font-bebas text-2xl rounded-2xl transition-all shadow-xl shadow-[#1D9E75]/20 group"
            >
              PARTICIPAR AHORA <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}
          <p className="text-center text-[9px] text-slate-500 font-bold uppercase tracking-widest">
            Al unirte, aceptas las reglas de fair-play de OZMAR SPORT.
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
