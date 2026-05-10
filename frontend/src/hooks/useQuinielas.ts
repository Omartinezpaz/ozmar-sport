import useSWR from 'swr';
import { fetcher } from '@/lib/api';

export function useQuinielas() {
    const { data: entries, error: entriesError, isLoading: entriesLoading } = useSWR(
        '/quinielas/user/entries',
        fetcher
    );

    const { data: activeQuinielas, error: activeError, isLoading: activeLoading } = useSWR(
        '/quinielas/active',
        fetcher
    );

    return {
        entries: Array.isArray(entries) ? entries : (entries?.data || []),
        activeQuinielas: Array.isArray(activeQuinielas) ? activeQuinielas : (activeQuinielas?.data || []),
        isLoading: entriesLoading || activeLoading,
        isError: entriesError || activeError
    };
}
