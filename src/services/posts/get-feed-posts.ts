// import { useQuery } from '@tanstack/react-query';

// import client from 'lib/utils/client';
// import { UserConfig } from 'services/user/config';
// import { QUERY_KEYS } from 'lib/constants/query-keys';
// import { PostData } from 'types/services/posts';

// async function getFeedPosts() {
//   const res = await client.get(UserConfig.feedPosts);

//   if (res.data.success === false) {
//     return undefined;
//   }

//   return res.data as {
//     success: boolean;
//     posts: {
//       data: PostData[];
//     };
//   };
// }

// function useFeedPosts() {
//   return useQuery({
//     queryKey: [QUERY_KEYS.getFeedPosts],
//     queryFn: getFeedPosts,
//   });
// }

// export default useFeedPosts;

import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { FEED_POSTS_LIMIT } from 'lib/constants/pagination';
import { FeedPostsData } from 'types/services/posts';

async function fetchFeedPosts({
  pageParam
}: {
  pageParam: number;
}): Promise<FeedPostsData> {
  const page = pageParam || 1;
  console.log(`📄 [Pagination] Fetching page ${page} with limit ${FEED_POSTS_LIMIT}`);
  
  const res = await client.get(UserConfig.feedPosts, {
    params: {
      limit: FEED_POSTS_LIMIT,
      page: page,
      recs_interval: 4,
    }
  });

  const postsData = res.data as FeedPostsData;
  const postsCount = postsData?.posts?.data?.length || postsData?.data?.posts?.length || 0;
  console.log(`✅ [Pagination] Page ${page} fetched successfully - ${postsCount} posts received`);
  
  return postsData;
}

function useFeedPosts() {
  return useInfiniteQuery<FeedPostsData, Error>({
    queryKey: [QUERY_KEYS.feedPosts],
    queryFn: async ({ pageParam }) =>
      fetchFeedPosts({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      const posts =
        (lastPage as any)?.posts?.data ??
        (lastPage as any)?.data?.posts ??
        [];

      if (!Array.isArray(posts) || posts.length < FEED_POSTS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    // ✅ Aggressive caching for better UX - posts stay cached for 5 minutes
    staleTime: 5 * 60 * 1000, // 5 minutes - data fresh rahega
    gcTime: 10 * 60 * 1000, // 10 minutes - cache mein rahega (previously cacheTime)
    // ✅ Keep previous data while fetching new data (no black screen)
    placeholderData: (previousData) => previousData,
    // ✅ Refetch on window focus but keep cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: true,
  });
}

function useRefetchFeedPosts() {
  const query = useFeedPosts();

  const refetchFeedPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user posts:', error);
    }
  };

  return {
    ...query,
    refetchFeedPosts
  };
}

export { useFeedPosts };
export default useRefetchFeedPosts;
