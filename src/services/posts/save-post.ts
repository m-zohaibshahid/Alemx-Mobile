import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function savePost(post_id: string) {
  const res = await client.post(`${PostConfig.savePost}/${post_id}`);
  return res.data;
}
