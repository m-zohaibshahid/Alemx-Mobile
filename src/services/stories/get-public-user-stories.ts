import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';

import type { StoryResponceData } from 'types/services/story';

interface StoryResponse {
  success: boolean;
  data?: {
    success?: boolean;
    profile?: {
      id: number;
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
    };
    stories?: StoryResponceData[];
  };
}

interface PublicUserStoriesResponse {
  data: StoryResponceData[];
  profile: any | null;
  success: boolean;
  nextPage?: number;
}

async function getPublicUserStories({
  pageParam = 1,
  userNumericId
}: {
  pageParam?: number;
  userNumericId?: string | number;
}): Promise<PublicUserStoriesResponse> {
  try {
    if (typeof pageParam !== 'number' || pageParam < 1) {
      pageParam = 1;
    }

    if (!userNumericId) {
      console.warn('[getPublicUserStories] userNumericId is missing');
      return {
        data: [],
        success: false,
        profile: null,
        nextPage: undefined
      };
    }

    console.log('[getPublicUserStories] Fetching stories for userNumericId:', userNumericId, 'page:', pageParam);

    // Use GET /stories/?user_id={numeric_id} endpoint
    const res = await client.get<StoryResponse>(`${StoryConfig.getStories}/`, {
      params: {
        page: pageParam,
        limit: 12,
        user_id: userNumericId // Use numeric ID for this endpoint
      }
    });

    console.log('[getPublicUserStories] API Response:', {
      success: res.data?.success,
      hasData: !!res.data?.data,
      storiesCount: res.data?.data?.stories?.length || 0
    });

    if (!res || !res.data) {
      console.warn('[getPublicUserStories] No response or data');
      return {
        data: [],
        success: false,
        profile: null,
        nextPage: undefined
      };
    }

    if (res.data.success === false) {
      console.warn('[getPublicUserStories] API returned success: false');
      return {
        data: [],
        success: false,
        profile: null,
        nextPage: undefined
      };
    }

    if (!res.data.data) {
      console.log('[getPublicUserStories] No data in response');
      return {
        data: [],
        profile: null,
        success: true,
        nextPage: undefined
      };
    }

    if (!res.data.data.stories) {
      console.log('[getPublicUserStories] No stories in response data');
      return {
        data: [],
        profile: res.data.data.profile || null,
        success: true,
        nextPage: undefined
      };
    }

    const stories = res.data.data.stories;
    const profile = res.data.data.profile;

    if (!Array.isArray(stories)) {
      console.warn('[getPublicUserStories] Stories is not an array');
      return {
        data: [],
        profile: profile,
        success: true,
        nextPage: undefined
      };
    }

    // Fixed pagination: if we got a full page (12 items), there might be more
    const nextPage = stories.length >= 12 ? pageParam + 1 : undefined;

    const result = {
      data: stories,
      profile: profile,
      success: true,
      nextPage: nextPage
    };

    console.log('[getPublicUserStories] Returning result:', {
      storiesCount: stories.length,
      hasNextPage: !!nextPage,
      nextPage: nextPage
    });

    return result;
  } catch (error) {
    console.error('[getPublicUserStories] Error fetching public user stories:', error);
    return {
      data: [],
      success: false,
      profile: null,
      nextPage: undefined
    };
  }
}

function usePublicUserStories(userNumericId?: string | number) {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.getStories, 'public-user', userNumericId],
    queryFn: ({ pageParam }) =>
      getPublicUserStories({ pageParam: (pageParam as number) || 1, userNumericId }),
    getNextPageParam: lastPage => {
      if (!lastPage || typeof lastPage.nextPage !== 'number') {
        return undefined;
      }
      return lastPage.nextPage;
    },
    initialPageParam: 1,
    retry: 3,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: !!userNumericId // Only fetch when userNumericId is available
  });
}

function useRefetchPublicUserStories(userNumericId?: string | number) {
  const query = usePublicUserStories(userNumericId);

  const refetchPublicUserStories = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('[useRefetchPublicUserStories] Failed to refetch public user stories:', error);
    }
  };

  return {
    ...query,
    refetchPublicUserStories
  };
}

export default useRefetchPublicUserStories;
