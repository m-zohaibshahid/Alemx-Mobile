import client from 'lib/utils/client';
import { PostConfig } from './config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

export async function repostPost(post_id: string, caption?: string) {
  let url = `${PostConfig.addToMyFeed}?post_id=${post_id}`;
  let requestBody: { caption?: string } | null = null;
  if (caption && caption.trim()) {
    requestBody = { caption: caption.trim() };
  }
  const res = await client.post(url, requestBody || undefined);
  return res.data;
}

export function useRepostPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, caption }: { postId: string; caption?: string }) => 
      repostPost(postId, caption),
    onSuccess: () => { 
      // showSuccessToast('Post reposted successfully');
    },

    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to repost';
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
    }
  });
}
