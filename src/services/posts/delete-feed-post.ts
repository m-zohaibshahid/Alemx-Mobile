import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function deleteFeedPost(postId: string) {
  const res = await client.delete(
    `${PostConfig.deleteFeedPost}?post_id=${postId}`
  );
  return res.data;
}
