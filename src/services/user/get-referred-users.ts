import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { REFERRED_USERS_LIMIT } from 'lib/constants/pagination';
import { ReferredUsersResponse } from 'types/services/user';

async function fetchReferredUsers({
  pageParam,
}: {
  pageParam: number;
}): Promise<ReferredUsersResponse> {
  const res = await client.get(UserConfig.referredUsers, {
    params: {
      limit: REFERRED_USERS_LIMIT,
      page: pageParam || 1,
    },
  });

  return res.data as ReferredUsersResponse;
}

function useReferredUsers() {
  return useInfiniteQuery<ReferredUsersResponse, Error>({
    queryKey: [QUERY_KEYS.referredUsers],
    queryFn: async ({ pageParam }) =>
      fetchReferredUsers({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.data.length < REFERRED_USERS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
  });
}

export default useReferredUsers;
