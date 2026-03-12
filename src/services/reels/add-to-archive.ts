import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function addToArchiveReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.addToArchiveReel}${reelId}`);
  return res.data;
}

export async function notInterestedeReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.notInterestedeReel}${reelId}`);
  return res.data;
}