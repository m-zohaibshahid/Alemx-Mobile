import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';

export async function getOneStory(storyId: string | number) {
    try {
        const res = await client.get(`${StoryConfig.getStories}/${storyId}`);
        return res.data;
    } catch (error) {
        console.error('Error fetching one story:', error);
        return { success: false };
    }
}

export function useOneStory(storyId: string | number | undefined) {
    return useQuery({
        queryKey: [QUERY_KEYS.getStories, storyId],
        queryFn: () => getOneStory(storyId!),
        enabled: !!storyId,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}
