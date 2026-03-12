import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { SearchConfig } from './config';

export type SearchHistoryItem = {
    query: string;
    type: string;
    timestamp: number;
    metadata?: any;
};

export type SearchHistoryResponse = {
    success: boolean;
    history: SearchHistoryItem[];
    count: number;
};

export function useSearchHistory(searchType: string = 'all', limit: number = 20) {
    return useQuery({
        queryKey: ['searchHistory', searchType, limit],
        queryFn: async () => {
            const response = await client.get(SearchConfig.getHistory, {
                params: { search_type: searchType, limit },
            });
            return response.data as SearchHistoryResponse;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
}

export function useClearSearchHistory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (searchType?: string) => {
            const response = await client.delete(SearchConfig.clearHistory, {
                data: { search_type: searchType },
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['searchHistory'] });
        },
    });
}

export function useRemoveSearchHistoryItem() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ query, searchType }: { query: string; searchType?: string }) => {
            const response = await client.post(SearchConfig.removeHistory, {
                query,
                search_type: searchType,
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['searchHistory'] });
        },
    });
}
