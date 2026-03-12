import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetFollowingsResponse } from 'types/services/user';


async function fetchFollowings({
  pageParam,
  keyword,
  user_id,
}: {
  pageParam: number,
  keyword: string,
  user_id: string,
}) {
  const limit = 20;

  const params = {
    limit,
    keyword,
    user_id,
  };

  const res = await client.get(UserConfig.followings, {
    params,
  });

  return res.data as GetFollowingsResponse;
}

function useFollowings({ keyword = '', user_id, enabled = true }: { keyword: string; user_id: string; enabled?: boolean }) {
  return useInfiniteQuery({
    queryKey: [`${QUERY_KEYS.followings}-${keyword}-${user_id}`],
    queryFn: ({ pageParam }) => fetchFollowings({ pageParam, keyword, user_id }),
    getNextPageParam: ({ data }, _, nextPageParam) => {
      if (!data.last_key) return undefined;

      return nextPageParam + 1
    },
    initialPageParam: 1,
    enabled
  });
}

export default useFollowings;
