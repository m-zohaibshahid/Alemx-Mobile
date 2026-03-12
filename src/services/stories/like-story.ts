import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function likeStory(storyId: string) {
  const url = `${StoryConfig.likeStory}${storyId}`;
  console.log('[API] likeStory request', { storyId, url, time: Date.now() });
  try {
    const res = await client.post(url);
    console.log('[API] likeStory response', { storyId, status: res?.status, data: res?.data, time: Date.now() });
    return res.data;
  } catch (err) {
    console.log('[API] likeStory error', { storyId, error: (err as any)?.response ?? err, time: Date.now() });
    throw err;
  }
}
