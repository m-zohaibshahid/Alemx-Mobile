import client from 'lib/utils/client';
import { StoryConfig } from './config';
import { shareStoryApiProps } from 'types/services/story';

export async function countShareStory(shareData: shareStoryApiProps) {
  const res = await client.post(StoryConfig.countShareStory, shareData);
  return res.data;
}

