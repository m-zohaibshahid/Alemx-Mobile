import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function allowCommentsReel(
  reelId: string,
  allowComments: boolean
) {
  const res = await client.patch(
    `${ReelsConfig.allowComments}${reelId}&allow_comments=${allowComments}`
  );
  return res.data;
}
