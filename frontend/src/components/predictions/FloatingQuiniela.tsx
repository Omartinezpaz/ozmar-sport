"use client";

import { useQuinielaStore } from "@/store/useQuinielaStore";
import { Ticket, X, ChevronRight, Share2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Mounted from "@/components/Mounted";
import { toast } from "sonner";

export function FloatingQuiniela() {
  const { items, removeItem, clearItems, getTotalMatches } = useQuinielaStore();
  const [isOpen, setIsOpen] = useState(false);
  
  const total = getTotalMatches();
  
  if (total === 0) return null;

  return (
    <Mounted>
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
        {/* Expanded Panel */}
        {isOpen && (
          <div className="w-80 md:w-96 bg-card/90 backdrop-blur-2xl border border-primary/20 rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
            <div className="p-4 border-b border-white/10 bg-gradient-to-r from-primary/20 to-transparent flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-black uppercase tracking-tighter">Mi Guía de Apuestas</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            
            <ScrollArea className="h-64 p-4">
              <div className="space-y-3">
                {items.map((item) => (
                  <div 
                    key={item.matchId}
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 group hover:border-primary/30 transition-all"
                  >
                    <div className="flex flex-col gap-0.5 overflow-hidden">
                      <span className="text-[10px] font-bold text-muted-foreground truncate">
                        {item.match.competition?.name || "Liga"}
                      </span>
                      <div className="text-xs font-black truncate">
                        {item.match.home_team.name} vs {item.match.away_team.name}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 ml-4">
                      <Badge className="bg-primary/20 text-primary border-primary/30 font-black h-6 w-6 flex items-center justify-center p-0">
                        {item.pick}
                      </Badge>
                      <button 
                        onClick={() => removeItem(item.matchId)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/20 rounded-lg transition-all"
                      >
                        <X className="w-3 h-3 text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            <div className="p-4 bg-muted/30 border-t border-white/10 space-y-3">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-muted-foreground">Selecciones:</span>
                <span className="text-primary">{total} de 15</span>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest h-9"
                  onClick={clearItems}
                >
                  Limpiar
                </Button>
                <Button 
                  size="sm" 
                  className="flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest h-9 bg-primary shadow-lg shadow-primary/20"
                  onClick={() => {
                    const text = items.map((i, index) => 
                      `${index + 1}. ${i.match.home_team.name} vs ${i.match.away_team.name} -> Pronóstico: ${i.pick === '1' ? 'Local' : i.pick === '2' ? 'Visitante' : 'Empate'} (${i.confidence.toFixed(0)}% Confianza)`
                    ).join('\n');
                    navigator.clipboard.writeText(`🎯 Mi Guía Ozmar Sport:\n\n${text}\n\nAnalizado con IA en Ozmar.sport`);
                    toast.success("¡Guía copiada al portapapeles! Úsala en tu app de apuestas.");
                  }}
                >
                  Generar Guía <Share2 className="w-3 h-3 ml-1" />
                </Button>
              </div>
              
              <p className="text-[9px] text-muted-foreground text-center font-medium px-4">
                Usa Ozmar Sport como referencia y realiza tus apuestas en tu casa favorita.
              </p>
            </div>
          </div>
        )}
        
        {/* Floating Bubble */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "h-14 w-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 group relative",
            isOpen ? "bg-card border-primary/50 rotate-90" : "bg-primary hover:scale-110 active:scale-95"
          )}
        >
          {isOpen ? (
            <X className="w-6 h-6 text-primary" />
          ) : (
            <>
              <Ticket className="w-6 h-6 text-primary-foreground group-hover:animate-bounce" />
              <Badge className="absolute -top-1 -right-1 bg-white text-primary font-black border-2 border-primary h-6 min-w-6 flex items-center justify-center rounded-full animate-in zoom-in">
                {total}
              </Badge>
            </>
          )}
        </button>
      </div>
    </Mounted>
  );
}
