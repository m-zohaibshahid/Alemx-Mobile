import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { WatchAndLearnConfig } from 'services/watch-and-learn/config';
import type { WatchAndLearnReqResponse } from 'types/services/watch-and-learn';


async function fetchTodayQuestions() {
  const res = await client.get(WatchAndLearnConfig.todayQuestions);

  return res.data as WatchAndLearnReqResponse;
}

function useTodayQuestions() {
  return useQuery({
    queryKey: [QUERY_KEYS.todayQuestions],
    queryFn: fetchTodayQuestions,
  });
}

export default useTodayQuestions;
