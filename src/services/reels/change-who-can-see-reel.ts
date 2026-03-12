import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function changeWhoCanSeeReel(
  reelId: string,
  data: 'CLOSE_FRIENDS' | 'EVERYONE' | 'FOLLOWERS'
) {
  const res = await client.patch(
    `${ReelsConfig.changeWhoCanSee}${reelId}&privacy=${data}`
  );
  return res.data;
}
