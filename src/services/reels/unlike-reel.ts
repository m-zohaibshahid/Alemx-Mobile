import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function unlikeReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.unlikeReel}${reelId}`);
  return res.data;
}
