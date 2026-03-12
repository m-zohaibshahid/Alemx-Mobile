// import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
// import client from 'lib/utils/client';
// import { ReelsConfig } from './config';

// export const fetchReelsReplyComments = async (
//   comment_id: number,
//   page: number = 1
// ): Promise<any[]> => {
//   try {
//     const res = await client.get(
//       `${ReelsConfig.gerReplyReelsComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
//     );

//     if (res.data === undefined || res.data === null) {
//       return [];
//     }

//     return res.data;
//   } catch (error) {
//     console.error('Error fetching comments:', error);
//     return [];
//   }
// };

// export const refetchComments = async (comment_id: number): Promise<any[]> => {
//   return await fetchReelsReplyComments(comment_id, 1);
// };

// export const loadMoreComments = async (
//   comment_id: number,
//   currentPage: number
// ): Promise<any[]> => {
//   return await fetchReelsReplyComments(comment_id, currentPage);
// };

// export async function replyReelsComment(comment_id: number, page: number) {
//   const res = await client.get(
//     `${ReelsConfig.gerReplyReelsComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
//   );
//   return res;
// }

import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';
import { ReelsConfig } from './config';
import type { ReplyCommentItemData } from 'components/comments';

interface FetchReelsReplyCommentsParams {
  pageParam: number;
  commentId: number;
}

interface ReelsReplyCommentsResponse {
  success: boolean;
  data: ReplyCommentItemData[];
}

async function fetchReelsReplyComments({
  pageParam,
  commentId
}: FetchReelsReplyCommentsParams): Promise<ReelsReplyCommentsResponse> {
  try {
    const res = await client.get(
      `${ReelsConfig.gerReplyReelsComments}${commentId}?page=${
        pageParam || 1
      }&limit=${COMMENTS_LIMIT}`
    );

    return {
      success: res.data?.success || false,
      data: Array.isArray(res.data?.data) ? res.data.data : []
    };
  } catch (error) {
    console.error('Error fetching reply comments:', error);
    return {
      success: false,
      data: []
    };
  }
}

function useReelsReplyComments(commentId: number, isSheetOpen: boolean) {
  return useInfiniteQuery<ReelsReplyCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getReelsComments, commentId],
    queryFn: async ({ pageParam = 1 }) =>
      fetchReelsReplyComments({
        pageParam: Number(pageParam),
        commentId
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.data || lastPage.data.length < COMMENTS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: isSheetOpen,
    retry: false
  });
}

function useRefetchReelsReplyComments(commentId: number, isSheetOpen: boolean) {
  const query = useReelsReplyComments(commentId, isSheetOpen);

  const refetchReelsReplyComments = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch reels reply comments:', error);
    }
  };

  return {
    ...query,
    refetchReelsReplyComments
  };
}

export default useRefetchReelsReplyComments;
