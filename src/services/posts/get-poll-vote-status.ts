import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PollVoteStatusResponse } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchPollVoteStatus(pollId: number): Promise<PollVoteStatusResponse> {
  const res = await client.get(`${PostConfig.pollVoteStatus}/${pollId}/vote-status`);
  return res.data as PollVoteStatusResponse;
}

function usePollVoteStatus(pollId: number) {
  return useQuery<PollVoteStatusResponse, Error>({
    queryKey: [QUERY_KEYS.pollVoteStatus, pollId],
    queryFn: () => fetchPollVoteStatus(pollId),
    enabled: !!pollId, // Only run query if pollId is provided
  });
}

function useRefetchPollVoteStatus(pollId: number) {
  const query = usePollVoteStatus(pollId);

  const refetchPollVoteStatus = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.log('error in refetchPollVoteStatus', error);
    }
  };

  return {
    ...query,
    refetchPollVoteStatus
  };
}

export default useRefetchPollVoteStatus;
