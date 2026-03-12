import { PostConfig } from './config';

import client from 'lib/utils/client';

export async function refetchNewFeed() {
  const res = await client.get(PostConfig.refetchFeed);
  return res;
}
