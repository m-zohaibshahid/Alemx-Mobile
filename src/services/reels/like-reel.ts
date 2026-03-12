import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function likeReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.likeReel}${reelId}`);
  return res.data;
}
