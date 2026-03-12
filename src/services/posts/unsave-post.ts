import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function unSavePost(post_id: string) {
  const res = await client.delete(`${PostConfig.unSavePosts}/${post_id}`);
  return res.data;
}
