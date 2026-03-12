import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function removeFromArchiveReel(reelId: string) {
  const res = await client.delete(`${ReelsConfig.addToArchiveReel}${reelId}`);
  return res.data;
}
