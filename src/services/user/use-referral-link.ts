import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';


async function fetchReferral(user_id: string) {
  const res = await client.get(UserConfig.referralLink, !!user_id ? {
    params: {
      user_id,
    },
  } : undefined);

  return res.data;
}

function useReferralLink({ user_id = '' }: { user_id?: string } = {}) {
  return useQuery({
    queryKey: [QUERY_KEYS.myReferralLink, user_id],
    queryFn: () => fetchReferral(user_id),
  });
}

export default useReferralLink;
