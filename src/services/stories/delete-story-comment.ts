import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { StoryConfig } from './config';

export async function deleteStoryComment(comment_id: number) {
  const res = await client.delete(`${StoryConfig.deleteComment}${comment_id}`);
  return res.data;
}
