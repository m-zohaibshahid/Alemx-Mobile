import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function addToBookmarksReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.saveReel}${reelId}`);
  return res.data;
}
export async function removeFromBookmarksReel(reelId: string) {
  const res = await client.delete(`${ReelsConfig.saveReel}${reelId}`);
  return res.data;
}