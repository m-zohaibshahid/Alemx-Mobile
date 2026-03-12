import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

async function getPaidViews() {
  const res = await client.get(UserConfig.paidViews);

  if (res.data.success === false) {
    return null;
  }

  return res.data as {
    user_id: string;
    earned: number;
    paid_content_view: number;
  };
}

function usePaidViews() {
  return useQuery({
    queryKey: [QUERY_KEYS.paidViews],
    queryFn: getPaidViews
  });
}

export default usePaidViews;
