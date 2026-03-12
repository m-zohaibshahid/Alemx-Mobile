import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { MY_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchMyReels({
  pageParam
}: {
  pageParam: number;
}): Promise<FeedReelsData> {
  console.log('========================================');
  console.log('📥 FETCH MY REELS API CALL');
  console.log('========================================');
  console.log('Page Param:', pageParam || 1);
  console.log('Limit:', MY_REELS_LIMIT);
  console.log('URL:', `${ReelsConfig.myReels}?limit=${MY_REELS_LIMIT}&page=${pageParam || 1}`);
  
  const res = await client.get(
    `${ReelsConfig.myReels}?limit=${MY_REELS_LIMIT}&page=${pageParam || 1}`
  );
  
  console.log('Response Status:', res.status);
  console.log('Response Data:', JSON.stringify(res.data, null, 2));
  
  // ✅ Transform API response to match ReelsData interface (same as get-feed-reels.ts)
  // API returns: profile_data, reel_images, reel_musics, reel_cover
  // Expected: profile, reel_images, reel_music, cover
  if (res.data?.data && Array.isArray(res.data.data)) {
    console.log('🔄 Transforming reels data...');
    console.log('Reels count in response:', res.data.data.length);
    
    const transformedReels = res.data.data.map((reel: any) => {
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

      // ✅ Map reel_musics (plural) to reel_music (singular) - CRITICAL FOR MUSIC PLAYBACK
      // Check both reel_musics and reel_music fields
      let reel_music = [];
      
      if (Array.isArray(reel.reel_musics) && reel.reel_musics.length > 0) {
        reel_music = reel.reel_musics;
        console.log('🎵 Using reel_musics (plural) from API');
      } else if (Array.isArray(reel.reel_music) && reel.reel_music.length > 0) {
        reel_music = reel.reel_music;
        console.log('🎵 Using reel_music (singular) from API');
      } else {
        reel_music = [];
        console.log('⚠️ No music data found in API response');
      }
      
      console.log('🎵 Reel music transformation:', {
        reel_id: reel.reel_id || reel.id,
        hasReelMusics: !!reel.reel_musics,
        reelMusicsLength: Array.isArray(reel.reel_musics) ? reel.reel_musics.length : 0,
        reelMusicsData: reel.reel_musics ? JSON.stringify(reel.reel_musics, null, 2) : 'N/A',
        hasReelMusic: !!reel.reel_music,
        reelMusicLength: Array.isArray(reel.reel_music) ? reel.reel_music.length : 0,
        reelMusicData: reel.reel_music ? JSON.stringify(reel.reel_music, null, 2) : 'N/A',
        transformedReelMusicLength: reel_music.length,
        transformedReelMusicData: reel_music.length > 0 ? JSON.stringify(reel_music, null, 2) : 'N/A',
        firstMusicUrl: reel_music[0]?.music?.music_url || 'N/A',
        firstMusicFull: reel_music[0] ? JSON.stringify(reel_music[0], null, 2) : 'N/A'
      });

      // Map reel_cover to cover
      const cover = reel.reel_cover?.images?.image_url || reel.cover || null;

      // Generate reel_id from id if not present
      const reel_id = reel.reel_id || String(reel.id);

      return {
        ...reel,
        reel_id,
        profile,
        reel_music, // ✅ Use transformed reel_music (singular)
        cover
      };
    });
    
    console.log('✅ Transformed reels count:', transformedReels.length);
    if (transformedReels.length > 0) {
      console.log('First reel ID:', transformedReels[0]?.reel_id || transformedReels[0]?.id);
      console.log('First reel has music:', !!transformedReels[0]?.reel_music?.length);
      if (transformedReels[0]?.reel_music?.length > 0) {
        console.log('First reel music URL:', transformedReels[0].reel_music[0]?.music?.music_url);
      }
      console.log('Last reel ID:', transformedReels[transformedReels.length - 1]?.reel_id || transformedReels[transformedReels.length - 1]?.id);
    }
    console.log('========================================');
    
    return {
      ...res.data,
      data: transformedReels
    } as FeedReelsData;
  }
  
  console.log('⚠️ No data array found in response');
  console.log('========================================');
  
  return res.data as FeedReelsData;
}

function useMyReels() {
  const query = useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getMyReels],
    queryFn: async ({ pageParam }) => {
      const result = await fetchMyReels({
        pageParam: (pageParam as number) || 1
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
    gcTime: 10 * 60 * 1000
  });

  return query;
}

function useRefetchMyReels() {
  const query = useMyReels();

  const refetchMyReels = async () => {
    try {
      const result = await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user reels:', error);
    }
  };

  return {
    ...query,
    refetchMyReels
  };
}

export default useRefetchMyReels;
