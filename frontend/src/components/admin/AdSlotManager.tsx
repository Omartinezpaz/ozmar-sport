"use client";

import { Tv, Upload, ExternalLink, MousePointerClick, Eye } from "lucide-react";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { cn } from "@/lib/utils";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface AdSlot {
  id: string;
  slot_name: string;
  is_active: boolean;
  content_url: string;
  click_url: string;
  impression_count: number;
  click_count: number;
}

interface AdSlotManagerProps {
  slots: AdSlot[];
  onUpload: (name: string, file: File) => Promise<void>;
}

// ─── AdSlotManager ────────────────────────────────────────────────────────────

export const AdSlotManager = ({ slots, onUpload }: AdSlotManagerProps) => {
  return (
    <div className="space-y-12">
      {slots.map((slot) => (
        <div 
          key={slot.id} 
          className="bg-card border-4 border-slate-950 dark:border-white/10 p-12 group hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,0.15)] dark:hover:shadow-none transition-all duration-500 relative overflow-hidden"
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12 border-b-2 border-slate-950/10 dark:border-white/5 pb-8">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 border-4 border-slate-950 dark:border-white/10 flex items-center justify-center text-slate-950 dark:text-white group-hover:bg-primary group-hover:text-slate-950 group-hover:border-primary transition-all duration-500">
                <Tv size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-4xl font-bebas font-black text-slate-950 dark:text-white uppercase tracking-tight leading-none">
                  {slot.slot_name}
                </h3>
                <span className="text-[10px] font-mono font-black text-slate-950/20 dark:text-white/20 uppercase tracking-[0.3em]">
                  ID TÉCNICO: {slot.id}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4 bg-slate-950/5 dark:bg-white/5 px-6 py-3 border-2 border-slate-950 dark:border-white/10">
              <div className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                slot.is_active ? "bg-primary" : "bg-slate-950/20 dark:text-white/20"
              )} />
              <span className={cn(
                "text-[10px] font-black uppercase tracking-[0.2em]",
                slot.is_active ? "text-slate-950 dark:text-white" : "text-slate-950/20 dark:text-white/20"
              )}>
                {slot.is_active ? "Comercialización Activa" : "Campaña Finalizada"}
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-16">
            {/* Visual Preview */}
            <div className="space-y-6">
              <span className="text-[10px] font-black text-slate-950/30 dark:text-white/30 uppercase tracking-[0.3em] font-mono">Creatividad Visual</span>
              <div className="aspect-video bg-slate-950/5 dark:bg-white/5 border-4 border-slate-950 dark:border-white/10 relative group overflow-hidden">
                {slot.content_url ? (
                  <ResilientImage 
                    src={slot.content_url} 
                    alt={slot.slot_name} 
                    fill 
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 opacity-80 group-hover:opacity-100" 
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[10px] font-black text-slate-950/10 dark:text-white/5 uppercase tracking-[0.5em]">No Asset Detected</span>
                  </div>
                )}
                
                <div className="absolute inset-0 bg-slate-950/90 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center">
                  <label className="cursor-pointer h-14 px-8 bg-white text-slate-950 font-black font-bebas text-lg tracking-widest flex items-center gap-3 hover:bg-primary transition-all">
                    <Upload size={18} />
                    <span>Reemplazar Arte</span>
                    <input 
                      type="file" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUpload(slot.slot_name, file);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Config & Stats */}
            <div className="space-y-12">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-950/30 dark:text-white/30 uppercase tracking-[0.3em] font-mono">Destino del Tráfico</label>
                <div className="flex items-center gap-4 group">
                   <div className="flex-1 border-b-2 border-slate-950 dark:border-white/10 py-2 text-xs font-mono font-bold text-slate-950 dark:text-white/60 truncate">
                     {slot.click_url || 'https://ozmar-sport.com/ad-target'}
                   </div>
                   <a 
                     href={slot.click_url || "#"} 
                     target="_blank" 
                     className="h-10 w-10 border-2 border-slate-950 dark:border-white/10 flex items-center justify-center text-slate-950/20 dark:text-white/20 hover:bg-primary hover:text-slate-950 hover:border-primary transition-all"
                   >
                     <ExternalLink size={16} />
                   </a>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4 bg-slate-950/5 dark:bg-white/5 p-8 border-l-4 border-slate-950 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <Eye size={12} className="text-slate-950/40 dark:text-white/40" />
                    <span className="text-[9px] font-black text-slate-950/40 dark:text-white/40 uppercase tracking-[0.2em]">Impresiones</span>
                  </div>
                  <p className="text-6xl font-bebas font-black text-slate-950 dark:text-white leading-none">
                    {slot.impression_count}
                  </p>
                </div>
                
                <div className="space-y-4 bg-primary/5 p-8 border-l-4 border-primary">
                  <div className="flex items-center gap-2">
                    <MousePointerClick size={12} className="text-primary" />
                    <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Clicks</span>
                  </div>
                  <p className="text-6xl font-bebas font-black text-primary leading-none">
                    {slot.click_count}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                 <button className="h-12 px-6 border-2 border-slate-950 dark:border-white/20 font-black font-bebas text-lg tracking-widest hover:bg-slate-950 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 transition-all">
                   Configurar Segmentación
                 </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
