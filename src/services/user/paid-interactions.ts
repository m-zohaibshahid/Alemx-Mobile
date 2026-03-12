import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

async function getPaidInteractions(value: string) {
  const res = await client.get(`${UserConfig.paidInteractions}${value}`);

  if (res.data.success === false) {
    return null;
  }

  return res.data as {
    filter_type: string;
    replies_total_earned: number;
    comments_total_earned: number;
    shares_total_earned: number;
    total_earned: number;
    percents: {
      replies_total_earned_p: number;
      comments_total_earned_p: number;
      shares_total_earned_p: number;
    };
  };
}

function usePaidInteractions(value: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.paidInteractions],
    queryFn: () => getPaidInteractions(value)
  });
}

export default usePaidInteractions;
