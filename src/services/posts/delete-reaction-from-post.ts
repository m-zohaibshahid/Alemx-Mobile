import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function deleteReactionFromPost(postId: number) {
  const res = await client.delete(
    `${PostConfig.deleteReactionFromPost}${postId}`
  );
  return res.data;
}
