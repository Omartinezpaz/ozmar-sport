import useSWR from 'swr';
import { fetcher, apiClient } from '@/lib/api';
import { toast } from 'sonner';

export function useWorldCupPools() {
    const { data: userPools, mutate: mutatePools, error, isLoading: poolsLoading } = useSWR(
        'world-cup/pools/me', 
        fetcher,
        {
            dedupingInterval: 5000,
            revalidateOnFocus: true
        }
    );

    const createPool = async (name: string, description?: string) => {
        try {
            const res = await apiClient.post('world-cup/pools/', { name, description });
            mutatePools();
            toast.success("Pool creado exitosamente");
            return res.data.data;
        } catch (err) {
            toast.error("No se pudo crear el pool");
            throw err;
        }
    };

    const joinPool = async (inviteCode: string) => {
        try {
            const res = await apiClient.post(`world-cup/pools/join/${inviteCode}`);
            mutatePools();
            toast.success("Te has unido al pool correctamente");
            return res.data.data;
        } catch (err) {
            toast.error("No se pudo unir al pool. Verifica el código.");
            throw err;
        }
    };

    return {
        userPools,
        createPool,
        joinPool,
        isLoading: poolsLoading && !userPools && !error
    };
}

export function useWorldCupRanking(poolId: number) {
    const { data: ranking, mutate, error, isLoading: rankingLoading } = useSWR(
        poolId ? `world-cup/pools/${poolId}/ranking` : null,
        fetcher,
        { 
            refreshInterval: 15000, // Polling cada 15s (Zen Adaptativo)
            revalidateOnFocus: true,
            dedupingInterval: 2000 // Evita refetch accidental en cambios de UI
        }
    );

    return {
        ranking,
        isLoading: rankingLoading && !ranking && !error,
        refresh: mutate
    };
}
