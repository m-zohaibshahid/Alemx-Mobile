import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function countSharePost(postId: string) {
  const res = await client.post(`${PostConfig.countSharePost}${postId}`);
  return res.data;
}
