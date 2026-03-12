import {
  useInfiniteQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from '@lib/constants/query-keys';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';
import { transformReelData } from './transformer';

async function fetchFeedReels({
  pageParam,
  type
}: {
  pageParam: number;
  type?: 'recommended' | 'friends' | 'near_me';
}): Promise<FeedReelsData> {
  try {
    console.log("fetchFeedReels: getting fetchFeedReels Rendering>>>>>>>>>>>>>>>>>>>>>");
    const res = await client.get(`${ReelsConfig.feedReels}`, {
      params: {
        limit: FEED_REELS_LIMIT,
        page: pageParam || 1,
        ...(type && { filter_type: type })
      }
    });
console.log("fetchFeedReels: res", res);
    if (!res || !res.data) {
      console.log('fetchFeedReels: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('fetchFeedReels: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    // API returns 'reels' property, not 'data' property
    // Check if reels property exists (even if empty array is valid)
    const reelsData = res.data.reels || res.data.data; // Support both 'reels' and 'data' for backward compatibility
    
    if (reelsData === undefined || reelsData === null) {
      console.log('fetchFeedReels: No reels/data property in response');
      // Return empty array instead of throwing error - empty response is valid
      return {
        success: res.data.success !== false,
        data: []
      } as FeedReelsData;
    }

    // Ensure data is an array (empty array is valid - means no reels available)
    const rawReelsArray = Array.isArray(reelsData) ? reelsData : [];
    
      // Transform API response to match ReelsData interface
      // API returns: profile_data, reel_images, reel_musics, reel_cover
      // Expected: profile, reel_images, reel_music, cover
      // Map reel_musics to reel_music (singular)
      const transformedReels = rawReelsArray.map((reel: any) => transformReelData(reel));

    console.log(
      'fetchFeedReelsDataLength: page',
      pageParam || 1,
      'limit',
      FEED_REELS_LIMIT,
      'records fetched:',
      transformedReels.length
    );

    // Return response with normalized data array
    return {
      success: res.data.success !== false,
      data: transformedReels
    } as FeedReelsData;
  } catch (error: any) {
    console.log('fetchFeedReels error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`fetchFeedReels: Server error ${status}:`, message);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      console.log('fetchFeedReels: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('fetchFeedReels: Other error:', error.message);
      throw error;
    }
  }
}

export function useFeedReels(type?: 'recommended' | 'friends' | 'near_me') {
  return useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getFeedReels, type],
    queryFn: async ({ pageParam }) =>
      fetchFeedReels({ pageParam: (pageParam as number) || 1, type }),
    getNextPageParam: (lastPage, allPages) => {
      const pageSize = Array.isArray(lastPage?.data) ? lastPage.data.length : 0;

      if (pageSize < FEED_REELS_LIMIT) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    retry: 2,
    retryDelay: 1000,
    // Keep reels data \"fresh\" for a long time so we reuse cache when coming back
    // You can lower this if you want more frequent automatic updates
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 60 minutes in cache before garbage-collected
    // ✅ Disable automatic refetch when screen remounts / app regains focus
    // We will only refetch manually via pull-to-refresh / explicit refetch()
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false
  });
}

function useRefetchFeedReels(type?: 'recommended' | 'friends' | 'near_me') {
  const query = useFeedReels(type);

  return query;
}

export async function fetchPollById(pollId: number) {
  try {
    console.log(`fetchPollById: FULL URL: ${client.defaults.baseURL}${ReelsConfig.getPollAnswer} with params:`, { poll_id: pollId });
    const res = await client.get(`${ReelsConfig.getPollAnswer}`, {
      params: { poll_id: pollId }
    });

    if (!res || !res.data) {
      console.log('fetchPollById: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('fetchPollById: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    return res.data;
  } catch (error: any) {
    console.log('fetchPollById error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`fetchPollById: Server error ${status}:`, message);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      console.log('fetchPollById: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('fetchPollById: Other error:', error.message);
      throw error;
    }
  }
}

export async function addPollAnswer(pollId: number, answerId: number) {
  try {
    console.log(`addPollAnswer: FULL URL: ${client.defaults.baseURL}${ReelsConfig.createAnswerPoll} with params:`, { poll_id: pollId, answer_id: answerId });
    const res = await client.post(`${ReelsConfig.createAnswerPoll}`, null, {
      params: { poll_id: pollId, answer_id: answerId }
    });
    console.log('addPollAnswer: Response data:', res.data);

    if (!res || !res.data) {
      console.log('addPollAnswer: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('addPollAnswer: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    return res.data;
  } catch (error: any) {
    console.log('addPollAnswer error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.detail?.[0]?.msg ||
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`addPollAnswer: Server error ${status}:`, message, 'Full details:', error.response.data);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      // Помилка мер  ежі
      console.log('addPollAnswer: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('addPollAnswer: Other error:', error.message);
      throw error;
    }
  }
}

function usePollVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pollId,
      answerId
    }: {
      pollId: number;
      answerId: number;
    }) => {
      try {
        await addPollAnswer(pollId, answerId);
        return await fetchPollById(pollId);
      } catch (error) {
        console.log('usePollVote mutationFn error:', error);
        throw error;
      }
    },
    onSuccess: async (apiResponse, variables) => {
      try {
        const serverPoll =
          apiResponse?.data?.poll ??
          (Array.isArray(apiResponse?.data?.answers) ? apiResponse.data : null) ??
          (Array.isArray(apiResponse?.answers) ? apiResponse : null);

        queryClient.setQueriesData(
          { queryKey: [QUERY_KEYS.getFeedReels] },
          (oldData: any) => {
            if (!oldData) return oldData;
            if (!serverPoll || serverPoll.id !== variables.pollId) return oldData;

            return {
              ...oldData,
              pages: oldData.pages.map((page: any) => ({
                ...page,
                data: page.data.map((reel: any) => {
                  if (reel.poll?.id !== variables.pollId) return reel;
                  return {
                    ...reel,
                    poll: {
                      ...reel.poll,
                      ...serverPoll,
                      user_answers: serverPoll.user_answers ?? reel.poll?.user_answers ?? [],
                      is_answered: true,
                      total_answers:
                        serverPoll.total_answers ?? (reel.poll?.total_answers || 0) + 1,
                      answers_percents:
                        serverPoll.answers_percents ?? reel.poll?.answers_percents ?? {}
                    }
                  };
                })
              }))
            };
          }
        );
      } catch (error) {
        console.log('usePollVote onSuccess error:', error);
      }
    },
    onError: error => {
      console.log('usePollVote onError:', error);
    }
  });
}

export default useRefetchFeedReels;
export { usePollVote };
