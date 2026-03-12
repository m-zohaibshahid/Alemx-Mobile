import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetFollowersResponse } from 'types/services/user';

async function fetchMyFollowers({
  pageParam,
  keyword
}: {
  pageParam: number;
  keyword: string;
}) {
  const limit = 20;

  const params = {
    limit,
    keyword,
    last_key: pageParam
  };

  const res = await client.get(UserConfig.followers, {
    params,
    paramsSerializer: {
      indexes: null
    }
  });

  return res.data as GetFollowersResponse;
}

function useMyFollowers(keyword = '', options = {}) {
  return useInfiniteQuery({
    queryKey: [`${QUERY_KEYS.myFollowers}-${keyword}`],
    queryFn: ({ pageParam }) => fetchMyFollowers({ pageParam, keyword }),
    getNextPageParam: ({ data }, _, nextPageParam) => {
      if (!data.last_key) return undefined;

      return nextPageParam + 1;
    },
    initialPageParam: 1,
    ...options
  });
}

export default useMyFollowers;
