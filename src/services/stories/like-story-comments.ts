import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function likeStoryComment(comment_id: number) {
  const res = await client.post(`${StoryConfig.likeStoryComment}${comment_id}`);
  return res.data;
}
