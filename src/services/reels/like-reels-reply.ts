import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function likeReelsReply(comment_id: number) {
  console.log('🔵 LIKE REPLY - comment_id:', comment_id);
  const res = await client.post(`${ReelsConfig.likeReelsReply}${comment_id}`);
  return res.data;
}

