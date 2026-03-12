import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { SearchConfig } from './config';
import type { SearchParams } from 'types/services/search';
import type { PostData } from 'types/services/posts';
import type { SearchedUserType } from 'types/services/user';
import type { ReelsData } from 'types/services/reels';

export type UnifiedSearchResult = {
    type: 'user' | 'reel' | 'post_image' | 'post_video';
    score: number;
    data: SearchedUserType | ReelsData | PostData;
};

export type UnifiedSearchResponse = {
    success: boolean;
    results: UnifiedSearchResult[];
    counts: {
        users: number;
        reels: number;
        posts: number;
        posts_images: number;
        posts_videos: number;
        total: number;
    };
    page: number;
    limit: number;
    is_recommendation: boolean;
};

export function useSearchAll(params: SearchParams, alwaysEnabled: boolean = false) {
    return useInfiniteQuery({
        queryKey: ['searchAll', params],
        queryFn: async ({ pageParam = 1 }) => {
            const response = await client.get(SearchConfig.allSearch, {
                params: {
                    query: params.searchText || undefined,
                    limit: params.limit || 20,
                    page: pageParam,
                    sort_by: params.sortBy,
                    date_posted: params.datePosted,
                    location_type: params.locationType,
                    account_type: params.accountType,
                    radius_km: params.radiusKm,
                },
            });
            return response.data as UnifiedSearchResponse;
        },
        getNextPageParam: (lastPage) => {
            if (lastPage.results.length < lastPage.limit) return undefined;
            return lastPage.page + 1;
        },
        initialPageParam: 1,
        enabled: alwaysEnabled || !!params.searchText,
    });
}
