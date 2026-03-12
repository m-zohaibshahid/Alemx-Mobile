import client from 'lib/utils/client';

import { StoryConfig } from './config';

export async function uploadStoryContent(formData: FormData) {
  const res = await client.post(
    `${StoryConfig.uploadStoriesContent}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );
  return res;
}
