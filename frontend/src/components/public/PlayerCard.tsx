import React from 'react';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { Users } from 'lucide-react';
import { Player } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PlayerCardProps {
  player: Player;
  className?: string;
}

export const PlayerCard = ({ player, className }: PlayerCardProps) => {
  return (
    <div className={cn(
      "bg-slate-50 border border-slate-100 rounded-[2rem] p-4 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 group",
      className
    )}>
      <div className="aspect-[4/5] bg-slate-200 rounded-[1.5rem] mb-4 overflow-hidden relative">
        {player.photo_url ? (
          <ResilientImage 
            src={player.photo_url} 
            alt={player.name} 
            className="group-hover:scale-110 transition-transform duration-700 ease-out"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
            <Users size={32} strokeWidth={1.5} />
          </div>
        )}
        
        {/* Dorsal Number */}
        {player.number && (
          <div className="absolute top-3 right-3 bg-slate-950 text-white w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs z-10 shadow-xl border border-white/10 group-hover:bg-emerald-500 group-hover:text-black transition-colors duration-500">
            {player.number}
          </div>
        )}

        {/* Position Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-4">
           <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
             {player.position}
           </span>
        </div>
      </div>
      
      <div className="px-1">
        <h3 className="font-black text-slate-900 text-sm uppercase leading-tight truncate group-hover:text-emerald-600 transition-colors">
          {player.name}
        </h3>
        <div className="flex items-center gap-2 mt-1.5">
          <div className="w-1 h-1 rounded-full bg-slate-300" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {player.position}
          </p>
        </div>
      </div>
    </div>
  );
};
