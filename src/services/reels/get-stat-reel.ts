import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function getStatReel(
  reelId: string,
  type: 'THIS_YEAR' | 'THIS_MONTH' | 'THIS_WEEK'
) {
  const res = await client.get(
    `${ReelsConfig.statReel}${reelId}&data_filter=${type}`
  );

  return res.data as {
    success: boolean;
    filter_type: 'THIS_YEAR' | 'THIS_MONTH' | 'THIS_WEEK';
    data: {
      views: number;
      likes: number;
      comments: number;
      shares: number;
    };
  };
}
