import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { StoryConfig } from './config';

export async function unhideStory(story_id: number) {
  const res = await client.post(`${StoryConfig.unhideStory}${story_id}`);
  return res.data;
}
