import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';
import { ReelsConfig } from './config';
import type { CommentsItemData } from 'components/comments-reels/comment-reels-types';

interface FetchReelsCommentsParams {
  pageParam: number;
  reelsId: string;
  sort: string;
}

interface ReelsCommentsResponse {
  comments: CommentsItemData[];
  total_comments: number;
}

async function fetchReelsComments({
  pageParam,
  reelsId,
  sort
}: FetchReelsCommentsParams): Promise<ReelsCommentsResponse> {
  try {
    // Validate inputs
    if (!reelsId || reelsId.trim() === '') {
      console.error('fetchReelsComments: Invalid reelsId provided:', reelsId);
      return {
        comments: [],
        total_comments: 0
      };
    }

    if (!sort || (sort !== 'hybrid' && sort !== 'newest' && sort !== 'oldest' && sort !== 'relevant')) {
      console.warn('fetchReelsComments: Invalid sort value, defaulting to hybrid. Provided:', sort);
      sort = 'hybrid';
    }

    const page = pageParam || 1;
    const url = `${ReelsConfig.gerReelsComments}${reelsId}?page=${page}&limit=${COMMENTS_LIMIT}&sort=${sort}`;
    
    console.log('fetchReelsComments: Request params:', {
      reelsId,
      page,
      limit: COMMENTS_LIMIT,
      sort,
      url
    });

    const res = await client.get(url);

    console.log('fetchReelsComments: Response received:', {
      status: res.status,
      hasComments: !!res.data?.comments,
      commentsCount: res.data?.comments?.length || 0,
      totalComments: res.data?.total_comments || 0
    });

    return {
      comments: Array.isArray(res.data?.comments) ? res.data.comments : [],
      total_comments: res.data?.total_comments || 0
    };
  } catch (error: any) {
    console.error('Error fetching reels comments:', error);
    console.error('Error details:', {
      message: error?.message,
      response: error?.response?.data,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      url: error?.config?.url,
      params: {
        reelsId,
        pageParam,
        sort
      }
    });
    return {
      comments: [],
      total_comments: 0
    };
  }
}

function useReelsComments(reelsId: string, sort: string, isSheetOpen: boolean) {
  return useInfiniteQuery<ReelsCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getReelsComments, reelsId, sort],
    queryFn: async ({ pageParam = 1 }) =>
      fetchReelsComments({
        pageParam: Number(pageParam),
        reelsId,
        sort
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.comments || lastPage.comments.length < COMMENTS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: isSheetOpen,
    retry: false
    // enabled: !!isSheetOpen && !!reelsId, // Only fetch when sheet is open AND reelsId exists
    // retry: false,
    // // Prevent ALL automatic refetching mechanisms
    // refetchOnWindowFocus: false,
    // refetchOnMount: false, // Don't refetch when component mounts
    // refetchOnReconnect: false,
    // refetchInterval: false, // Don't poll for updates
    // refetchIntervalInBackground: false,
    // staleTime: 5 * 60 * 1000, // 5 minutes - data fresh rahega
    // gcTime: 10 * 60 * 1000, // 10 minutes - cache mein rahega
  });
}

function useRefetchReelsComments(
  reelsId: string,
  sort: string,
  isSheetOpen: boolean
) {
  const query = useReelsComments(reelsId, sort, isSheetOpen);

  const refetchReelsComments = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch reels comments:', error);
    }
  };

  return {
    ...query,
    refetchReelsComments
  };
}

export default useRefetchReelsComments;
