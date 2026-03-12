import client from 'lib/utils/client';

import { StoryConfig } from './config';

export async function addStory(formData: FormData) {
  const res = await client.post(`${StoryConfig.createStory}/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res;
}
