import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function unlikeStoryComment(comment_id: number) {
  const res = await client.post(
    `${StoryConfig.unlikeStoryComment}${comment_id}`
  );
  return res.data;
}
