import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function deleteReelsComment(comment_id: number) {
  const res = await client.delete(`${ReelsConfig.deleteReelsComment}?comment_id=${comment_id}`);
  return res.data;
}

