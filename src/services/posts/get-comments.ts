import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';
import { PostConfig } from './config';

export interface Comment {
  id: number;
  user_id: string;
  user_photo: string;
  comment_text: string;
  created_at: string;
  likes_count: number;
  reply_count: number;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  comment_media: any;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

interface PostCommentsResponse {
  total_comments: number;
  comments: Comment[];
  is_my_post: boolean;
}

interface FetchPostCommentsParams {
  pageParam: number;
  postId: number;
  sortBy: string;
}

async function fetchPostComments({
  pageParam,
  postId,
  sortBy
}: FetchPostCommentsParams): Promise<PostCommentsResponse> {
  const page = pageParam || 1;
  console.log(`📥 [Comments API] Fetching comments - PostId: ${postId}, Page: ${page}, SortBy: ${sortBy}`);

  const res = await client.get(`${PostConfig.postComments}${postId}/`, {
    params: {
      limit: COMMENTS_LIMIT,
      page: page,
      sort_by: sortBy
    }
  });

  const commentsData = res.data as PostCommentsResponse;
  console.log(`✅ [Comments API] Fetched ${commentsData.comments.length} comments for PostId: ${postId}, Page: ${page}`);

  return commentsData;
}

function usePostComments(postId: number, sortBy: string, isSheetOpen: boolean) {
  return useInfiniteQuery<PostCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getPostComments, postId, sortBy],
    queryFn: async ({ pageParam }) =>
      fetchPostComments({
        pageParam: (pageParam as number) || 1,
        postId,
        sortBy
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.comments.length < COMMENTS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: !!isSheetOpen && !!postId, // ✅ Only fetch when sheet is open AND postId exists
    retry: false,
    // ✅ Prevent ALL automatic refetching mechanisms
    refetchOnWindowFocus: false,
    refetchOnMount: true, // Allow refetch when component mounts if data is stale/invalidated
    refetchOnReconnect: false,
    refetchInterval: false, // Don't poll for updates
    refetchIntervalInBackground: false,
    staleTime: 5 * 60 * 1000, // 5 minutes - data fresh rahega (reverted from Infinity)
    gcTime: 10 * 60 * 1000, // 10 minutes - cache mein rahega
  });
}

function useRefetchPostComments(
  postId: number,
  sortBy: string,
  isSheetOpen: boolean
) {
  const query = usePostComments(postId, sortBy, isSheetOpen);

  const refetchPostComments = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch post comments:', error);
    }
  };

  return {
    ...query,
    refetchPostComments
  };
}

export default useRefetchPostComments;
