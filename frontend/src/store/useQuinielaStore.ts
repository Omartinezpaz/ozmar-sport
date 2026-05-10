import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Match } from '@/lib/types';
import { toast } from 'sonner';

interface QuinielaItem {
  matchId: number;
  match: Match;
  pick: '1' | 'X' | '2';
  confidence: number;
}

interface QuinielaStore {
  items: QuinielaItem[];
  addItem: (match: Match, pick: '1' | 'X' | '2', confidence: number) => void;
  removeItem: (matchId: number) => void;
  clearItems: () => void;
  getTotalMatches: () => number;
}

export const useQuinielaStore = create<QuinielaStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (match, pick, confidence) => {
        const { items } = get();
        const exists = items.find((item) => item.matchId === match.id);
        
        if (exists) {
          // Update pick if already exists
          set({
            items: items.map((item) => 
              item.matchId === match.id ? { ...item, pick, confidence } : item
            )
          });
          toast.success(`Pick actualizado para ${match.home_team.name} vs ${match.away_team.name}`);
        } else {
          // Add new item
          if (items.length >= 15) {
            toast.error('Tu quiniela personal no puede tener más de 15 partidos.');
            return;
          }
          
          set({
            items: [...items, { matchId: match.id, match, pick, confidence }]
          });
          toast.success(`Añadido: ${match.home_team.name} vs ${match.away_team.name}`);
        }
      },
      
      removeItem: (matchId) => {
        set({
          items: get().items.filter((item) => item.matchId !== matchId)
        });
      },
      
      clearItems: () => set({ items: [] }),
      
      getTotalMatches: () => get().items.length,
    }),
    {
      name: 'ozmar-quiniela-slip',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
