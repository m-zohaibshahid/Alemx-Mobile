import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { PostConfig } from './config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { PostData } from 'types/services/posts';

async function fetchVideosPosts({
  pageParam,
  userId
}: {
  pageParam: number;
  userId?: string | number;
}): Promise<PostData[]> {
  const res = await client.get(PostConfig.videosPosts, {
    params: {
      limit: POSTS_USERS_LIMIT,
      page: pageParam || 1,
      user_id: userId
    }
  });

  return res.data as PostData[];
}

function useVideosPosts(
  selectedTabId: number,
  PROFILE_TAB_BTNS: any,
  userId?: number | string,
  isPublic: boolean = false
) {
  return useInfiniteQuery<PostData[], Error>({
    queryKey: [QUERY_KEYS.videosPosts],
    queryFn: async ({ pageParam }) =>
      fetchVideosPosts({ pageParam: (pageParam as number) || 1, userId }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < POSTS_USERS_LIMIT) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: selectedTabId === PROFILE_TAB_BTNS[isPublic ? 2 : 3]?.id
  });
}

function useRefetchVideosPosts(
  selectedTabId: number,
  PROFILE_TAB_BTNS: any,
  userId?: number | string,
  isPublic: boolean = false
) {
  const query = useVideosPosts(
    selectedTabId,
    PROFILE_TAB_BTNS,
    userId,
    isPublic
  );

  const refetchVideosPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch videos:', error);
    }
  };

  return {
    ...query,
    refetchVideosPosts
  };
}

export default useRefetchVideosPosts;
