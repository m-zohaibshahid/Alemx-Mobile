import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import type { StoryResponceData } from 'types/services/story';

import { StoryConfig } from './config';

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

async function getUserStoriesById({
  pageParam = 1,
  userDataId
}: {
  pageParam?: number;
  userDataId?: string | number;
}) {
    console.log(">>>>>>>>++++ get stories")
  try {
    if (typeof pageParam !== 'number' || pageParam < 1) {
      pageParam = 1;
    }

    if (!userDataId) {
      console.warn('[getUserStoriesById] userDataId is missing');
      return {
        data: [],
        success: false,
        nextPage: undefined
      };
    }

    console.log('[getUserStoriesById] Fetching stories for userDataId:', userDataId, 'page:', pageParam);

    const res = await client.get<StoryResponse>(`${StoryConfig.getStories}/`, {
      params: {
        page: pageParam,
        limit: 12,
        id: userDataId // Use database id (userDataId) to fetch stories
      }
    });
    console.log('>>>>>>>>>>>>+++++ [getUserStoriesById] res:', res);
    console.log('[getUserStoriesById] API Response:', {
      success: res.data?.success,
      hasData: !!res.data?.data,
      storiesCount: res.data?.data?.stories?.length || 0
    });

    if (!res || !res.data) {
      console.warn('[getUserStoriesById] No response or data');
      return {
        data: [],
        success: false,
        nextPage: undefined
      };
    }

    if (res.data.success === false) {
      console.warn('[getUserStoriesById] API returned success: false');
      return {
        data: [],
        success: false,
        nextPage: undefined
      };
    }

    if (!res.data.data) {
      console.log('[getUserStoriesById] No data in response');
      return {
        data: [],
        profile: null,
        success: true,
        nextPage: undefined
      };
    }

    if (!res.data.data.stories) {
      console.log('[getUserStoriesById] No stories in response data');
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
      console.warn('[getUserStoriesById] Stories is not an array');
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

    console.log('[getUserStoriesById] Returning result:', {
      storiesCount: stories.length,
      hasNextPage: !!nextPage,
      nextPage: nextPage
    });

    return result;
  } catch (error) {
    console.error('[getUserStoriesById] Error fetching user stories:', error);
    return {
      data: [],
      success: false,
      nextPage: undefined
    };
  }
}

function useUserStoriesById(userDataId?: string | number) {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.getStories, 'user', userDataId],
    queryFn: ({ pageParam }) =>
      getUserStoriesById({ pageParam: (pageParam as number) || 1, userDataId }),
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
    enabled: !!userDataId // Only fetch when userDataId is available
  });
}

function useRefetchUserStoriesById(userDataId?: string | number) {
  const query = useUserStoriesById(userDataId);

  const refetchUserStories = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('[useRefetchUserStoriesById] Failed to refetch user stories:', error);
    }
  };

  return {
    ...query,
    refetchUserStories
  };
}

export default useRefetchUserStoriesById;
