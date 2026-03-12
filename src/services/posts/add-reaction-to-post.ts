import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function addReactionToPost(data: {
  post_id: number;
  reaction: string;
}) {
  const res = await client.post(PostConfig.addReactionToPost, data);
  return res.data;
}
