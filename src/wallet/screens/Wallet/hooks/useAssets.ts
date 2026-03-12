import { useInfiniteQuery } from '@tanstack/react-query';
import { getAssetsApi } from 'wallet/WalletApi';
import { AssetsResponse, UseAssetsParams } from './type';

export const useAssets = ({
    search,
    sort_by = null,
    is_essential,
    limit = 20,
}: UseAssetsParams = {}) => {
    return useInfiniteQuery<AssetsResponse>({
        queryKey: ['assets', search, sort_by, is_essential, limit],

        queryFn: ({ pageParam = null }) =>
            getAssetsApi({
                search: search?.trim() || null,
                sort_by,
                is_essential:
                    typeof is_essential === 'boolean' ? is_essential : null,
                cursor: pageParam as number | null,
                limit,
            }),

        initialPageParam: null,

        getNextPageParam: (lastPage) =>
            lastPage?.next_cursor ?? undefined,

        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });
};
