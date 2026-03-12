import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function publishDraftReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.publishDraftReel}${reelId}`);
  return res.data;
}
