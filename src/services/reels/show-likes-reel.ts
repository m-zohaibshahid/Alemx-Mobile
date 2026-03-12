import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function showLikesReel(reelId: string, showLikes: boolean) {
  const res = await client.patch(
    `${ReelsConfig.showLikes}${reelId}&show_likes=${showLikes}`
  );
  return res.data;
}
