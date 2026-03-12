import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function createReplyStoryComment(data: {
  story_id: number;
  content: string;
  comment_id: number;
  image_id?: number;
}) {
  const res = await client.post(StoryConfig.storyCreateReplyComment, data);
  return res.data;
}
