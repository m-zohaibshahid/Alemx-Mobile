import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetFollowingsResponse } from 'types/services/user';

async function fetchMyFollowings({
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

  const res = await client.get(UserConfig.followings, {
    params,
    paramsSerializer: {
      indexes: null
    }
  });

  return res.data as GetFollowingsResponse;
}

function useMyFollowings(keyword = '', options = {}) {
  return useInfiniteQuery({
    queryKey: [`${QUERY_KEYS.myFollowings}-${keyword}`],
    queryFn: ({ pageParam }) => fetchMyFollowings({ pageParam, keyword }),
    getNextPageParam: (lastPage, _, nextPageParam) => {
      // Safely check if data exists and has last_key
      if (!lastPage?.data?.last_key) return undefined;

      return nextPageParam + 1;
    },
    initialPageParam: 1,
    ...options
  });
}

export default useMyFollowings;
