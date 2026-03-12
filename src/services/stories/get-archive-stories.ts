import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';
import type { StoriesData } from 'navigation/screens/add-story';

export interface ArchiveStoriesResponse {
  success: boolean;
  data: StoriesData[];
  message?: string;
}

async function fetchArchiveStories(): Promise<ArchiveStoriesResponse> {
  try {
    const res = await client.get(StoryConfig.archiveStories);

    if (!res || !res.data) {
      return {
        success: false,
        data: []
      };
    }

    if (res.data.success === false) {
      return {
        success: false,
        data: []
      };
    }

    // API might return stories directly or in a data property
    const stories = res.data.data?.stories || res.data.stories || res.data.data || [];

    return {
      success: res.data.success !== false,
      data: Array.isArray(stories) ? stories : []
    };
  } catch (error) {
    console.error('[fetchArchiveStories] Error:', error);
    return {
      success: false,
      data: []
    };
  }
}

function useArchiveStories() {
  return useQuery<ArchiveStoriesResponse, Error>({
    queryKey: [QUERY_KEYS.archiveStories],
    queryFn: fetchArchiveStories,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
}

export default useArchiveStories;
