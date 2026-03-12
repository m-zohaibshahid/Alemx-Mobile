import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function unlikeStory(storyId: string) {
  const url = `${StoryConfig.unlikeStory}${storyId}`;
  console.log('[API] unlikeStory request', { storyId, url, time: Date.now() });
  try {
    const res = await client.post(url);
    console.log('[API] unlikeStory response', { storyId, status: res?.status, data: res?.data, time: Date.now() });
    return res.data;
  } catch (err) {
    console.log('[API] unlikeStory error', { storyId, error: (err as any)?.response ?? err, time: Date.now() });
    throw err;
  }
}
