import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

interface Prediction {
  matchId: string;
  homeScore: number | null;
  awayScore: number | null;
  penaltyWinnerId?: string | null;
  isSubmitted: boolean;
}

interface GroupPrediction {
  groupId: string;
  teamIds: string[]; // Ordenados del 1 al 4
}

interface BracketStore {
  predictions: Record<string, Prediction>;
  groupPredictions: Record<string, GroupPrediction>;
  bestThirdTeamIds: string[]; // IDs de los 8 mejores terceros
  setPrediction: (matchId: string, data: Partial<Prediction>) => void;
  setGroupPrediction: (groupId: string, teamIds: string[]) => void;
  setBestThirds: (teamIds: string[]) => void;
  submitPredictions: (poolId: number) => Promise<void>;
  submitGlobalBracket: () => Promise<void>;
  loadPredictions: (poolId: number) => Promise<void>;
  loadGlobalPredictions: () => Promise<void>;
  reset: () => void;
}

export const useBracketPredictions = create<BracketStore>()(
  persist(
    (set, get) => ({
      predictions: {},
      groupPredictions: {},
      bestThirdTeamIds: [],
      setPrediction: (matchId, data) => set(state => ({
        predictions: {
          ...state.predictions,
          [matchId]: { 
            ...(state.predictions[matchId] || { 
              matchId, 
              homeScore: null, 
              awayScore: null, 
              isSubmitted: false 
            }), 
            ...data,
            isSubmitted: false // Reset always on edit to force resync
          }
        }
      })),
      setGroupPrediction: (groupId, teamIds) => set(state => {
        // Al cambiar las posiciones de un grupo, debemos validar los mejores terceros.
        // Si un equipo de este grupo estaba en bestThirdTeamIds pero ya NO está en 3ra posición, lo eliminamos.
        let removedTeams = 0;
        const newBestThirds = state.bestThirdTeamIds.filter(tid => {
          // Buscamos si el equipo pertenece a este grupo
          const isFromThisGroup = teamIds.includes(tid);
          if (isFromThisGroup) {
            // teamIds[2] es el 3er lugar (índice 0, 1, 2, 3)
            const isStillThird = teamIds[2] === tid;
            if (!isStillThird) removedTeams++;
            return isStillThird;
          }
          return true; // Si es de otro grupo, se mantiene
        });

        if (removedTeams > 0) {
          toast.warning("Ajuste de Integridad", {
            description: "Se han removido equipos de tu selección de mejores terceros porque ya no ocupan la 3ra posición en su grupo."
          });
        }

        return {
          groupPredictions: {
            ...state.groupPredictions,
            [groupId]: { groupId, teamIds }
          },
          bestThirdTeamIds: newBestThirds
        };
      }),
      setBestThirds: (teamIds) => set({ bestThirdTeamIds: teamIds }),
      submitPredictions: async (poolId) => {
        const { predictions, groupPredictions, bestThirdTeamIds } = get();
        
        try {
          const payload = {
            pool_id: poolId,
            match_predictions: Object.values(predictions).map(p => ({
              match_id: p.matchId,
              home_score: p.homeScore,
              away_score: p.awayScore,
              penalty_winner_id: p.penaltyWinnerId
            })),
            group_predictions: Object.values(groupPredictions).map(gp => ({
              group_id: gp.groupId,
              team_ids: gp.teamIds
            })),
            best_thirds: bestThirdTeamIds
          };

          await apiClient.post('/v1/world-cup/pools/predictions/bulk', payload);

          // Marcar todos como enviados
          const updated = { ...predictions };
          Object.keys(updated).forEach(id => {
            updated[id].isSubmitted = true;
          });
          set({ predictions: updated });
          toast.success("Predicciones sincronizadas con la Élite");
        } catch (err) {
          toast.error("Error al sincronizar con el servidor");
          throw err;
        }
      },
      submitGlobalBracket: async () => {
        const { predictions, groupPredictions, bestThirdTeamIds } = get();
        
        try {
          const payload = {
            match_predictions: Object.values(predictions).map(p => ({
              match_id: p.matchId,
              home_score: p.homeScore,
              away_score: p.awayScore,
              penalty_winner_id: p.penaltyWinnerId
            })),
            group_predictions: Object.values(groupPredictions).map(gp => ({
              group_id: gp.groupId,
              team_ids: gp.teamIds
            })),
            best_thirds: bestThirdTeamIds
          };

          await apiClient.post('/v1/world-cup/sync', payload);

          // Marcar todos como enviados
          const updated = { ...predictions };
          Object.keys(updated).forEach(id => {
            updated[id].isSubmitted = true;
          });
          set({ predictions: updated });
          toast.success("Bracket global sincronizado");
        } catch (err) {
          toast.error("Error al sincronizar con el servidor");
          throw err;
        }
      },
      loadPredictions: async (poolId) => {
        try {
          const res = await apiClient.get(`/v1/world-cup/pools/${poolId}/my-predictions`);
          const { bracket_data, match_predictions } = res.data.data;
          
          const newPredictions: Record<string, Prediction> = {};
          match_predictions.forEach((p: any) => {
            newPredictions[p.match_id] = {
              matchId: p.match_id,
              homeScore: p.home_score,
              awayScore: p.away_score,
              penaltyWinnerId: p.penalty_winner_id,
              isSubmitted: true
            };
          });

          const groupPredictions: Record<string, GroupPrediction> = {};
          if (bracket_data?.group_predictions) {
            bracket_data.group_predictions.forEach((gp: any) => {
              groupPredictions[gp.group_id] = { groupId: gp.group_id, teamIds: gp.team_ids };
            });
          }

          set({ 
            predictions: newPredictions, 
            groupPredictions,
            bestThirdTeamIds: bracket_data?.best_thirds || []
          });
        } catch (err) {
          console.error("Error loading predictions:", err);
        }
      },
      loadGlobalPredictions: async () => {
        try {
          const res = await apiClient.get(`/v1/world-cup/me`);
          if (!res.data.data) return;

          const { bracket_data } = res.data.data;
          if (!bracket_data) return;

          const newPredictions: Record<string, Prediction> = {};
          if (bracket_data.match_predictions) {
            bracket_data.match_predictions.forEach((p: any) => {
              newPredictions[p.match_id] = {
                matchId: p.match_id,
                homeScore: p.home_score,
                awayScore: p.away_score,
                penaltyWinnerId: p.penalty_winner_id,
                isSubmitted: true
              };
            });
          }

          const groupPredictions: Record<string, GroupPrediction> = {};
          if (bracket_data.group_predictions) {
            bracket_data.group_predictions.forEach((gp: any) => {
              groupPredictions[gp.group_id] = { groupId: gp.group_id, teamIds: gp.team_ids };
            });
          }

          set({ 
            predictions: newPredictions, 
            groupPredictions,
            bestThirdTeamIds: bracket_data.best_thirds || []
          });
        } catch (err) {
          console.error("Error loading global predictions:", err);
        }
      },
      reset: () => set({ predictions: {}, groupPredictions: {}, bestThirdTeamIds: [] })
    }),
    { name: 'ozmar-wc-bracket-v1' }
  )
);
