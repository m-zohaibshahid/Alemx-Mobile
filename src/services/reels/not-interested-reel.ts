import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function notInterestedReel(reel_id: string) {
  try {
    const res = await client.post(`${ReelsConfig.notInterestedeReel}${reel_id}`);
    return res.data;
  } catch (error) {
    console.error('Error in notInterestedReel:', error);
    throw error;
  }
}
