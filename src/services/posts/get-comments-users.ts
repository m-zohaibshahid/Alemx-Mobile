import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostConfig } from './config';

async function getCommentsUsers(keyword: string) {
  const res = await client.get(
    `${PostConfig.getUsersComments}${keyword}?page=1&limit=20`
  );

  if (res.data.success === false) {
    return [];
  }

  return res.data as {
    user_id: string;
    nickname: string;
    user_photo: string;
  }[];
}

function useCommentsUsers(keyword: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.commentsUsers],
    queryFn: () => getCommentsUsers(keyword)
  });
}

export default useCommentsUsers;
