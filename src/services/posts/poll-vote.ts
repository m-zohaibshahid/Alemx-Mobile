import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PollVoteRequest, PollVoteResponse } from 'types/services/posts';
import { PostConfig } from './config';

async function voteOnPoll(data: PollVoteRequest): Promise<PollVoteResponse> {
  const res = await client.post(PostConfig.pollVote, data);
  return res.data as PollVoteResponse;
}

function usePollVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: voteOnPoll,
    onSuccess: (data: PollVoteResponse) => {
      // Invalidate poll-related queries after successful vote
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.pollVote],
      });
      
      // Invalidate specific poll data query
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.pollData, data.poll.id],
      });
      
      // Invalidate poll vote status query
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.pollVoteStatus, data.poll.id],
      });
    },
  });
}

export default usePollVote;
