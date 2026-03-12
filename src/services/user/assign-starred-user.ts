import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

export async function addStarUser(profile_ids: string[]) {
  const res = await client.post(UserConfig.addStarredUsers.replace(/\/$/, ''), {
    profile_ids: profile_ids
  });

  return res.data;
}
