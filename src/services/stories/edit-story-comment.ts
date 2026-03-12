import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function editStoryComment(data: {
  comment_id: number;
  content: string;
  image_id: number | null;
}) {
  const res = await client.post(StoryConfig.editComment, data);
  return res.data;
}
