import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import useUser from 'store/user';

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

async function getMyStories({ pageParam = 1 }) {
  try {
    if (typeof pageParam !== 'number' || pageParam < 1) {
      pageParam = 1;
    }

    const res = await client.get<StoryResponse>(`${StoryConfig.getStories}/`, {
      params: {
        page: pageParam,
        limit: 12
      }
    });
console.log('res.data>>>>>>>>>>>>>>>>>>>>>=======', res.data);
    if (!res || !res.data) {
      return {
        data: [],
        success: false,
        nextPage: undefined
      };
    }

    if (res.data.success === false) {
      return {
        data: [],
        success: false,
        nextPage: undefined
      };
    }

    if (!res.data.data) {
      return {
        data: [],
        profile: null,
        success: true,
        nextPage: undefined
      };
    }

    if (!res.data.data.stories) {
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

    return result;
  } catch (error) {
    return {
      data: [],
      success: false,
      nextPage: undefined
    };
  }
}

function useMyStories() {
  const { user } = useUser();
  const userId = user?.user_id;

  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.getStories, userId],
    queryFn: getMyStories,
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
    enabled: !!userId
  });
}

export default useMyStories;
