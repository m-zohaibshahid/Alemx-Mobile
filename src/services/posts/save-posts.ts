import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { SavedPostData } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchSavePosts({
  pageParam
}: {
  pageParam: number;
}): Promise<SavedPostData> {
  const res = await client.get(PostConfig.savePosts, {
    params: {
      limit: POSTS_USERS_LIMIT,
      page: pageParam || 1
    }
  });

  return res.data as SavedPostData;
}

function useSavePosts() {
  return useInfiniteQuery<SavedPostData, Error>({
    queryKey: [QUERY_KEYS.savePosts],
    queryFn: async ({ pageParam }) =>
      fetchSavePosts({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.data.posts.length < POSTS_USERS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchSavePosts() {
  const query = useSavePosts();

  const refetchSavePosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user posts:', error);
    }
  };

  return {
    ...query,
    refetchSavePosts
  };
}

export default useRefetchSavePosts;
