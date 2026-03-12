import { useQuery } from '@tanstack/react-query';

import type { StoryData } from 'types/services/story';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { StoryConfig } from './config';

async function getCurrentStories(user_id: string) {
  const res = await client.get(
    `${StoryConfig.currentStory}?user_id=${user_id}`
  );
  if (res.data.success === false) {
    return null;
  }
  console.log(
    'res++++++++++++++++++++++++++++',
    JSON.stringify(res.data, null, 2)
  );
  return res.data as { success: boolean; data: StoryData };
}

function useCurrentStories(user_id: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.currentStories, user_id],
    queryFn: () => getCurrentStories(user_id)
  });
}

export async function getNextPrevStory(userId: string) {
  try {
    const response = await client.get(
      `${StoryConfig.currentStory}?user_id=${userId}`
    );

    return response.data;
  } catch (error) {
    console.error('Error get stories:', error);
    return null;
  }
}

export default useCurrentStories;
