import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { UserPostData } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchUserPosts({
  pageParam,
  userId
}: {
  pageParam: number;
  userId?: string | number;
}): Promise<UserPostData> {
  const res = await client.get(PostConfig.userPosts, {
    params: {
      limit: POSTS_USERS_LIMIT,
      page: pageParam || 1,
      user_id: userId
    }
  });

  return res.data as UserPostData;
}

function useUserPosts(userId?: string | number) {
  return useInfiniteQuery<UserPostData, Error>({
    queryKey: [QUERY_KEYS.userPosts, userId],
    queryFn: async ({ pageParam }) =>
      fetchUserPosts({ pageParam: (pageParam as number) || 1, userId }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !lastPage.data || !lastPage.data.posts) {
        console.log('[getUserPosts] No lastPage or data, stopping pagination');
        return undefined;
      }
      
      const postsCount = lastPage.data.posts.length;
      const totalPosts = lastPage.data.total_posts || 0;
      
      // Calculate total loaded posts across all pages
      const totalLoadedPosts = allPages.reduce((sum, page) => {
        return sum + (page?.data?.posts?.length || 0);
      }, 0);
      
      // Check if we've loaded all posts by comparing with total_posts
      // Primary check: compare loaded posts with total_posts
      const hasMoreByTotal = totalLoadedPosts < totalPosts;
      // Secondary check: if current page has full limit, likely more pages exist
      // But prioritize total_posts comparison
      const hasMoreByLimit = postsCount >= POSTS_USERS_LIMIT;
      
      // Use total_posts as primary indicator, limit as secondary
      // If total_posts says we have more, continue loading
      // If total_posts is 0 or not available, fall back to limit check
      const hasMore = totalPosts > 0 
        ? hasMoreByTotal 
        : hasMoreByLimit;
      
      if (!hasMore) {
        console.log('[getUserPosts] Reached last page, stopping pagination');
        return undefined;
      }
      
      const nextPage = allPages.length + 1;
      console.log(`[getUserPosts] Returning next page: ${nextPage}`);
      return nextPage;
    },
    initialPageParam: 1
  });
}

function useRefetchUserPosts(userId?: string | number) {
  const query = useUserPosts(userId);

  const refetchUserPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user posts:', error);
    }
  };

  return {
    ...query,
    refetchUserPosts
  };
}

export default useRefetchUserPosts;
