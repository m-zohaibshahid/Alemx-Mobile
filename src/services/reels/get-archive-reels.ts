import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchArchiveReels({
  pageParam
}: {
  pageParam: number;
}): Promise<FeedReelsData> {
  try {
    const res = await client.get(`${ReelsConfig.archiveReels}`, {
      params: {
        limit: FEED_REELS_LIMIT,
        page: pageParam || 1
      }
    });

    if (!res || !res.data) {
      return {
        success: false,
        data: []
      } as FeedReelsData;
    }

    if (res.data.success === false) {
      return {
        success: false,
        data: []
      } as FeedReelsData;
    }

    // API might return 'reels' or 'data' property
    const reelsData = res.data.reels || res.data.data || [];
    
    if (!Array.isArray(reelsData)) {
      return {
        success: res.data.success !== false,
        data: []
      } as FeedReelsData;
    }

    // Transform API response to match FeedReelsData interface
    const transformedReels = reelsData.map((reel: any) => ({
      ...reel,
      profile: reel.profile_data || reel.profile,
      reel_music: reel.reel_musics?.[0] || reel.reel_music,
      cover: reel.reel_cover || reel.cover
    }));

    return {
      success: res.data.success !== false,
      data: transformedReels
    } as FeedReelsData;
  } catch (error) {
    console.error('[fetchArchiveReels] Error:', error);
    return {
      success: false,
      data: []
    } as FeedReelsData;
  }
}

function useArchiveReels() {
  return useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.archiveReels],
    queryFn: async ({ pageParam }) => {
      const result = await fetchArchiveReels({
        pageParam: (pageParam as number) || 1
      });
      return result;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !lastPage.data) return undefined;
      
      const pageSize = Array.isArray(lastPage.data) ? lastPage.data.length : 0;
      
      if (pageSize === 0 || pageSize < FEED_REELS_LIMIT) {
        return undefined;
      }
      
      return allPages.length + 1;
    },
    initialPageParam: 1,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
}

export default useArchiveReels;
