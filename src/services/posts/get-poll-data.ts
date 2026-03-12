import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PollDataResponse } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchPollData(pollId: number): Promise<PollDataResponse> {
  const res = await client.get(`${PostConfig.pollData}/${pollId}`);
  return res.data as PollDataResponse;
}

function usePollData(pollId: number) {
  return useQuery<PollDataResponse, Error>({
    queryKey: [QUERY_KEYS.pollData, pollId],
    queryFn: () => fetchPollData(pollId),
    enabled: !!pollId, // Only run query if pollId is provided
  });
}

function useRefetchPollData(pollId: number) {
  const query = usePollData(pollId);

  const refetchPollData = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.log('error in refetchPollData', error);
    }
  };

  return {
    ...query,
    refetchPollData
  };
}

export default useRefetchPollData;
