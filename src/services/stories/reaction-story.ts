import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function reactionStory(data: {
  story_id: number;
  reaction: string;
}) {
  const datapas= JSON.stringify(data)
  const res = await client.post(StoryConfig.storyReaction, datapas);
  return res.data;
}
