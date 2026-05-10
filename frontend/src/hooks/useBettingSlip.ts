import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/lib/api';

export interface BettingPickInput {
  id?: string;
  match_id: number;
  pick_type: string;
  selected_outcome: string;
  actual_odds?: number;
  suggested_stake?: number;
  confidence?: 'high' | 'medium' | 'low';
  label?: string;
  notes?: string;
  synced?: boolean;
}

interface BettingSlipState {
  localPicks: BettingPickInput[];
  syncedSlips: any[];
  addPick: (pick: BettingPickInput) => void;
  removePick: (id: string) => void;
  clearLocalPicks: () => void;
  syncToBackend: (userId: number, locale?: string) => Promise<void>;
  fetchSyncedSlips: () => Promise<void>;
}

export const useBettingSlip = create<BettingSlipState>()(
  persist(
    (set, get) => ({
      localPicks: [],
      syncedSlips: [],
      
      addPick: (pick) => set((state) => ({ 
        localPicks: [...state.localPicks, { ...pick, id: crypto.randomUUID(), synced: false }] 
      })),
      
      removePick: (id) => set((state) => ({
        localPicks: state.localPicks.filter(p => p.id !== id)
      })),
      
      clearLocalPicks: () => set({ localPicks: [] }),
      
      syncToBackend: async (userId: number, locale: string = 'es') => {
        const { localPicks } = get();
        const unsynced = localPicks.filter(p => !p.synced);
        if (unsynced.length === 0) return;
        
        try {
            const isEs = locale.startsWith('es');
            const dateStr = new Date().toLocaleDateString(locale);
            
            // Primero crear un slip (boleto) agrupado para estos picks
            const slipRes = await apiClient.post('/betting/slips', {
                name: isEs ? `Quiniela ${dateStr}` : `Betting Slip ${dateStr}`,
                description: isEs ? 'Sincronizado desde local storage' : 'Synced from local storage'
            });
            
            const slipId = slipRes.data.data.id;
            
            // Subir picks uno por uno (o podríamos optimizar con un endpoint bulk)
            for (const pick of unsynced) {
                await apiClient.post('/betting/picks', {
                    ...pick,
                    slip_id: slipId
                });
            }
            
            // Marcar como sincronizado y limpiar local
            set({ localPicks: [] });
            await get().fetchSyncedSlips();
        } catch (error) {
            console.error('Failed to sync picks:', error);
            throw error;
        }
      },
      
      fetchSyncedSlips: async () => {
        try {
            const response = await apiClient.get('/betting/slips');
            set({ syncedSlips: response.data.data });
        } catch (error) {
            console.error('Failed to fetch slips:', error);
        }
      }
    }),
    { name: 'ozmar-betting-slip-v2' } 
  )
);
