import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function addPostToMyFeed(postId: string) {
  const res = await client.post(`${PostConfig.addToMyFeed}?post_id=${postId}`);
  return res.data;
}
