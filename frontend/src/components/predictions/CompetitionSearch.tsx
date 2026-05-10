'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Trophy, ChevronRight, Globe } from 'lucide-react';
import { ResilientImage } from '@/components/ui/ResilientImage';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { competitionsApi } from '@/lib/api';
import { Competition } from '@/lib/types';
import { useDebounce } from 'react-use';
import { Input } from '@/components/ui/input';

export function CompetitionSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Debounce search
  useDebounce(
    async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const data = await competitionsApi.search(query);
        setResults(data);
        setIsOpen(data.length > 0);
      } catch (error) {
        console.error('Error searching competitions:', error);
      } finally {
        setLoading(false);
      }
    },
    300,
    [query]
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (comp: Competition) => {
    setIsOpen(false);
    setQuery(comp.name);
    // Redirect to the competition page
    router.push(`/ligas/${comp.slug}`);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto mt-12">
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-[1.6rem] blur opacity-0 group-focus-within:opacity-100 transition duration-1000"></div>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors z-10" size={20} />
          <Input
            type="text"
            placeholder="BUSCAR LIGA O COMPETICIÓN..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.length >= 2) setIsOpen(true);
            }}
            onFocus={() => {
              if (results.length > 0) setIsOpen(true);
            }}
            className="w-full h-16 bg-white/5 border-white/10 rounded-[1.5rem] pl-14 pr-12 text-white font-black uppercase tracking-widest placeholder:text-slate-600 focus:border-emerald-500/50 focus:ring-0 transition-all text-sm border-2 backdrop-blur-sm shadow-2xl"
          />
          {loading && (
            <Loader2 className="absolute right-5 top-1/2 -translate-y-1/2 text-emerald-500 animate-spin" size={20} />
          )}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (results.length > 0 || (query.length >= 2 && !loading)) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="absolute top-full mt-4 w-full bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-50 p-2"
          >
            {results.length > 0 ? (
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                <div className="p-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-4 py-2 border-b border-white/5">
                    Resultados encontrados
                </div>
                {results.map((comp) => (
                  <button
                    key={comp.id}
                    onClick={() => handleSelect(comp)}
                    className="w-full flex items-center justify-between p-4 hover:bg-white/5 rounded-[1.5rem] transition-all group"
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className="relative w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 group-hover:border-emerald-500/50 transition-all overflow-hidden p-2">
                        {comp.logo_url ? (
                          <ResilientImage 
                            src={comp.logo_url} 
                            alt={comp.name} 
                            className="filter group-hover:brightness-110 transition-all" 
                          />
                        ) : (
                          <Trophy className="text-slate-500" size={20} />
                        )}
                      </div>
                      <div>
                        <div className="text-white font-black text-sm uppercase tracking-tight group-hover:text-emerald-400 transition-colors">{comp.name}</div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                {comp.country?.name || 'Internacional'}
                            </span>
                            {comp.is_featured && (
                                <span className="bg-emerald-500/10 text-emerald-500 text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter border border-emerald-500/20">
                                    ÉLITE
                                </span>
                            )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">VER LIGA</span>
                        <ChevronRight className="text-emerald-500" size={16} />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10 text-slate-600">
                    <Globe size={24} />
                </div>
                <div className="text-white font-black text-xs uppercase tracking-widest mb-1">No se encontraron ligas</div>
                <div className="text-slate-500 text-[10px] font-bold uppercase tracking-tight">Intenta con el nombre de un país o competición</div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(16, 185, 129, 0.3);
        }
      `}</style>
    </div>
  );
}
