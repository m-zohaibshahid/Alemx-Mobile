import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function getCountriesReel(reelId: string) {
  const res = await client.get(`${ReelsConfig.getCountriesReel}${reelId}`);

  return res.data as {
    success: true;
    data: {
      country: string;
      views: number;
    }[];
  };
}
