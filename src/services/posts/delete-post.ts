import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function deletePost(post_id: number) {
  const res = await client.delete(`${PostConfig.deletePost}/${post_id}`);
  return res.data;
}
