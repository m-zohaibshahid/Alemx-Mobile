import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function createStoryComment(data: {
  story_id: number;
  content: string;
  image_id?: number;
}) {
  const res = await client.post(StoryConfig.storyCreateComment, data);
  return res.data;
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';

export const useCreateStoryComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStoryComment,
    onSuccess: async () => {
      // ✅ Auto-refetch story comments by invalidating the query key
      // This will trigger a refresh in any active useStoryComments listeners
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.getStoryComments]
      });
    },
  });
};
