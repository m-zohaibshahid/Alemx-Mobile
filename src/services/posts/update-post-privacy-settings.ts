import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostConfig } from './config';

export interface PostPrivacySettings {
  view_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
  comment_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
  repost_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
  share_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
  use_global_privacy: boolean;
}

export interface UpdatePostPrivacyData {
  privacy_settings: PostPrivacySettings;
}

async function updatePostPrivacySettings(post_id: number, data: UpdatePostPrivacyData) {
  const res = await client.put(`${PostConfig.postPrivacySettings}/${post_id}/privacy-settings`, data);
  return res.data;
}

function useUpdatePostPrivacySettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, data }: { postId: number; data: UpdatePostPrivacyData }) =>
      updatePostPrivacySettings(postId, data),
    onSuccess: (_: any, variables: { postId: number; data: UpdatePostPrivacyData }) => {
      // Invalidate and refetch post privacy settings after successful update
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.postPrivacySettings, variables.postId],
      });
    },
  });
}

export default useUpdatePostPrivacySettings;
