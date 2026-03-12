import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { User } from 'types/base/User';

async function getBlockUsers() {
  const res = await client.get(UserConfig.blockUsers);

  if (res.data.success === false) {
    return undefined;
  }

  return res.data as User[];
}

function useGetBlackListUsers() {
  return useQuery({
    queryKey: [QUERY_KEYS.blockUsers],
    queryFn: getBlockUsers,
  });
}

export default useGetBlackListUsers;
