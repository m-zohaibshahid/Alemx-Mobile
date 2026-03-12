import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function countShareReel(reelId: string) {
  console.log(`${ReelsConfig.countShareReel}${reelId}`);

  const res = await client.post(`${ReelsConfig.countShareReel}${reelId}`);
  return res.data;
}
