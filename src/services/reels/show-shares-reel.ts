import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function showSharesReel(reelId: string, showShares: boolean) {
  const res = await client.patch(
    `${ReelsConfig.showShares}${reelId}&show_shares=${showShares}`
  );
  return res.data;
}
