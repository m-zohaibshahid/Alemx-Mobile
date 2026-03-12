import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function unlikeReelsReply(comment_id: number) {
  console.log('🔵 UNLIKE REPLY - comment_id:', comment_id);
  const res = await client.post(`${ReelsConfig.unlikeReelsReply}${comment_id}`);
  return res.data;
}

