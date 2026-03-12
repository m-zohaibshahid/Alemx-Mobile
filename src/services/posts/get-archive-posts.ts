import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { SavedPostData } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchArchivePosts({
  pageParam
}: {
  pageParam: number;
}): Promise<SavedPostData> {
  try {
    const res = await client.get(PostConfig.archivePosts, {
      params: {
        limit: POSTS_USERS_LIMIT,
        page: pageParam || 1
      }
    });

    console.log('[fetchArchivePosts] API Response:', {
      status: res.status,
      hasData: !!res.data,
      hasPosts: !!res.data?.data?.posts,
      postsCount: res.data?.data?.posts?.length || 0,
      success: res.data?.success
    });

    // Ensure the response matches SavedPostData structure
    if (!res.data?.data) {
      console.warn('[fetchArchivePosts] No data in response, returning empty structure');
      return {
        success: false,
        data: {
          posts: [],
          total_posts: 0
        }
      };
    }

    return res.data as SavedPostData;
  } catch (error) {
    console.error('[fetchArchivePosts] Error:', error);
    return {
      success: false,
      data: {
        posts: [],
        total_posts: 0
      }
    };
  }
}

function useArchivePosts() {
  return useInfiniteQuery<SavedPostData, Error>({
    queryKey: [QUERY_KEYS.archivePosts],
    queryFn: async ({ pageParam }) =>
      fetchArchivePosts({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.data.posts.length < POSTS_USERS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

export default useArchivePosts;
