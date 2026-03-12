import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { MY_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchPublicUserReels({
  pageParam,
  userId
}: {
  pageParam: number;
  userId?: string;
}): Promise<FeedReelsData> {
  try {
    console.log('[fetchPublicUserReels] Fetching reels for userId:', userId, 'page:', pageParam || 1);
    
    if (!userId) {
      console.warn('[fetchPublicUserReels] userId is missing');
      return {
        success: false,
        data: []
      } as FeedReelsData;
    }

    // Use GET /reels/?user_id={uuid} endpoint
    const res = await client.get(`${ReelsConfig.myReels}`, {
      params: {
        limit: MY_REELS_LIMIT,
        page: pageParam || 1,
        user_id: userId // Use UUID for this endpoint
      }
    });

    console.log('[fetchPublicUserReels] Response Status:', res.status);
    console.log('[fetchPublicUserReels] Response Data:', JSON.stringify(res.data, null, 2));

    if (!res || !res.data) {
      console.log('[fetchPublicUserReels] No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('[fetchPublicUserReels] Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    // API returns 'reels' property or 'data' property
    const reelsData = res.data.reels || res.data.data;

    if (reelsData === undefined || reelsData === null) {
      console.log('[fetchPublicUserReels] No reels/data property in response');
      return {
        success: res.data.success !== false,
        data: []
      } as FeedReelsData;
    }

    // Ensure data is an array
    const rawReelsArray = Array.isArray(reelsData) ? reelsData : [];

    // Transform API response to match ReelsData interface
    // API returns: profile_data, reel_images, reel_musics, reel_cover
    // Expected: profile, reel_images, reel_music, cover
    const transformedReels = rawReelsArray.map((reel: any) => {
      // Map profile_data to profile - ALWAYS ensure profile exists
      let profile = reel.profile_data
        ? {
            id: reel.profile_data.user_id || reel.user_id || 0,
            user_id: reel.profile_data.user_id || '',
            username: reel.profile_data.username || '',
            nickname: reel.profile_data.nickname || '',
            profile_photo: reel.profile_data.profile_photo || '',
            followed: reel.profile_data.is_followed || false
          }
        : reel.profile; // Fallback to existing profile if profile_data doesn't exist

      // Ensure profile always exists with default values
      if (!profile) {
        profile = {
          id: reel.user_id || 0,
          user_id: String(reel.user_id || ''),
          username: '',
          nickname: '',
          profile_photo: '',
          followed: false
        };
      }

      // Map reel_musics to reel_music (singular)
      const reel_music = Array.isArray(reel.reel_musics) ? reel.reel_musics : (reel.reel_music || []);

      // Map reel_cover to cover - try multiple extraction paths
      let cover = null;
      if (reel.reel_cover) {
        // Try nested structure first
        if (reel.reel_cover?.images?.image_url) {
          cover = reel.reel_cover.images.image_url;
        } else if (reel.reel_cover?.image_url) {
          cover = reel.reel_cover.image_url;
        } else if (typeof reel.reel_cover === 'string') {
          cover = reel.reel_cover;
        }
      }
      // Fallback to cover field
      if (!cover && reel.cover) {
        cover = typeof reel.cover === 'string' ? reel.cover : reel.cover?.image_url || reel.cover?.images?.image_url || null;
      }
      // Fallback to first reel_image
      if (!cover && reel.reel_images && Array.isArray(reel.reel_images) && reel.reel_images.length > 0) {
        cover = reel.reel_images[0]?.images?.image_url || reel.reel_images[0]?.image_url || null;
      }
      
      console.log('[fetchPublicUserReels] Reel cover extraction:', {
        reel_id: reel.reel_id || reel.id,
        has_reel_cover: !!reel.reel_cover,
        has_cover: !!reel.cover,
        has_reel_images: !!(reel.reel_images && reel.reel_images.length > 0),
        extracted_cover: cover
      });

      // Generate reel_id from id if not present
      const reel_id = reel.reel_id || String(reel.id);

      return {
        ...reel,
        reel_id,
        profile,
        reel_music,
        cover,
        // Ensure all required fields exist
        total_likes: reel.total_likes || 0,
        total_comments: reel.total_comments || 0,
        total_views: reel.view_count || reel.total_views || 0,
        total_shares: reel.share_count || reel.total_shares || 0,
        is_liked: reel.is_liked || false,
        is_saved: reel.is_saved || false,
        allow_comments: reel.allow_comments !== false,
        show_likes: reel.show_likes !== false,
        show_shares: reel.show_shares !== false,
        allow_download: reel.allow_download !== false,
        privacy_status: reel.privacy_status || 'EVERYONE',
        blocked_people: reel.blocked_people || {},
        hashtags: reel.hashtags || [],
        mentioned_users: reel.mentioned_users || {},
        people: reel.people || null,
        location: reel.location || null,
        poll: reel.poll || null
      };
    });

    console.log(
      '[fetchPublicUserReels] page',
      pageParam || 1,
      'limit',
      MY_REELS_LIMIT,
      'records fetched:',
      transformedReels.length
    );

    // Return response with normalized data array
    return {
      success: res.data.success !== false,
      data: transformedReels
    } as FeedReelsData;
  } catch (error) {
    console.error('[fetchPublicUserReels] Error fetching public user reels:', error);
    throw error;
  }
}

function usePublicUserReels(userId?: string) {
  const query = useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getMyReels, 'public-user', userId],
    queryFn: async ({ pageParam }) => {
      const result = await fetchPublicUserReels({
        pageParam: (pageParam as number) || 1,
        userId
      });
      return result;
    },
    getNextPageParam: (lastPage, allPages) => {
      // If no last page or no data, no next page
      if (!lastPage || !lastPage.data) return undefined;

      const pageSize = Array.isArray(lastPage.data) ? lastPage.data.length : 0;

      // If page size is less than limit, we've reached the end
      // Also check if page is empty (no more data)
      if (pageSize === 0 || pageSize < MY_REELS_LIMIT) {
        return undefined;
      }

      // Otherwise, return next page number
      return allPages.length + 1;
    },
    initialPageParam: 1,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: !!userId // Only fetch when userId is available
  });

  return query;
}

function useRefetchPublicUserReels(userId?: string) {
  const query = usePublicUserReels(userId);

  const refetchPublicUserReels = async () => {
    try {
      const result = await query.refetch();
    } catch (error) {
      console.error('[useRefetchPublicUserReels] Failed to refetch public user reels:', error);
    }
  };

  return {
    ...query,
    refetchPublicUserReels
  };
}

export default useRefetchPublicUserReels;
