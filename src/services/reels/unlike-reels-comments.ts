import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function unlikeReelsComment(comment_id: number) {
  const res = await client.post(
    `${ReelsConfig.unlikeReelsComment}${comment_id}`
  );

  return res.data;
}
