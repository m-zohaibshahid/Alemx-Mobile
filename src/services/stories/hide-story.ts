import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { StoryConfig } from './config';

export async function hideStory(story_id: number) {
  const res = await client.post(`${StoryConfig.hideStory}${story_id}`);
  return res.data;
}
