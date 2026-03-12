import client from 'lib/utils/client';
import { PostConfig } from './config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';

export async function pinPost(post_id: string) {
  const res = await client.post(`${PostConfig.pinPost}${post_id}`);
  return res.data;
}

// Helper to update post in paginated data
const updatePostInPages = (oldData: any, postId: string, updates: any) => {
  if (!oldData?.pages) {
    return oldData;
  }

  return {
    ...oldData,
    pages: oldData.pages.map((page: any) => {
      const data = page?.data;
      const posts = data?.posts;

      if (!Array.isArray(posts)) {
        return page;
      }

      const updatedPosts = posts.map((post: any) => {
        const postIdentifier = post?.id ?? post?.post_id;
        return String(postIdentifier) === String(postId)
          ? { ...post, ...updates }
          : post;
      });

      return {
        ...page,
        data: {
          ...data,
          posts: updatedPosts
        }
      };
    })
  };
};

function usePinPost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (postId: string) => pinPost(postId),
    
    // ✅ Optimistic update - pin shows INSTANTLY!
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => 
        updatePostInPages(old, postId, { is_pin: true })
      );

      return { previousData };
    },
    
    onError: (error, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      console.error('Failed to pin post:', error);
    },
    
    onSuccess: () => {
      // Toasts are handled at the UI layer via useAppToast
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
    }
  });
}

export default usePinPost;