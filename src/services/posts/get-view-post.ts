import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostConfig } from './config';
import { OnePostData } from 'types/services/posts';

async function getViewPost(post_id: string | number) {
  const res = await client.get(`${PostConfig.getOnePost}/${post_id}`);

  if (res.data.success === false) {
    return undefined;
  }

  return res.data as OnePostData;
}

function useGetViewPost(post_id: string | number) {
  return useQuery({
    queryKey: [QUERY_KEYS.customLink],
    queryFn: () => getViewPost(post_id)
  });
}

export async function getOnePost(post_id: string | number) {
  const res = await client.get(`${PostConfig.getOnePost}/${post_id}`);

  return res.data as OnePostData;
}

export default useGetViewPost;
