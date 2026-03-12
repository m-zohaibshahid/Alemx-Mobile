import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';
import { StoryConfig } from './config';
import { Comment } from 'services/posts/get-comments';

interface FetchCommentsCommentsParams {
  page: number;
  storyId: number;
  sort_by: string;
}

interface StoryCommentsResponse {
  total_comments: number;
  comments: Comment[];
  is_my_post: boolean;
}

async function fetchStoryComments({
  page,
  storyId,
  sort_by
}: FetchCommentsCommentsParams): Promise<StoryCommentsResponse> {
  const res = await client.get(
    `${StoryConfig.getStoryComments}${storyId}?sort_by=${sort_by}&page=${page || 1
    }&limit=${COMMENTS_LIMIT}`
  );

  return res.data;
}

function useStoryComments(
  storyId: number,
  sortBy: string,
  isSheetOpen: boolean
) {
  return useInfiniteQuery<StoryCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getStoryComments, storyId, sortBy],
    queryFn: async ({ pageParam }) =>
      fetchStoryComments({
        page: (pageParam as number) || 1,
        storyId,
        sort_by: sortBy
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (
        !lastPage ||
        !Array.isArray(lastPage.comments) ||
        lastPage.comments.length < COMMENTS_LIMIT
      )
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: isSheetOpen,
    retry: false
  });
}

function useRefetchStoryComments(
  storyId: number,
  sortBy: string,
  isSheetOpen: boolean
) {
  const query = useStoryComments(storyId, sortBy, isSheetOpen);

  const refetchStoryComments = async () => {
    try {
      await query.refetch();
      console.log("Comments is refetching")
    } catch (error) {
      console.error('Failed to refetch post comments:', error);
    }
  };

  return {
    ...query,
    refetchStoryComments
  };
}

export default useRefetchStoryComments;
