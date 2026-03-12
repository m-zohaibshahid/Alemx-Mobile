import client from 'lib/utils/client';
import { PostConfig } from './config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';

export async function unpinPost(postId: string): Promise<{success: boolean, message: string}> {
  const res = await client.delete(`${PostConfig.unpinPost}${postId}`);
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

function useUnPinPost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (postId: string) => unpinPost(postId),
    
    // ✅ Optimistic update - unpin shows INSTANTLY!
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => 
        updatePostInPages(old, postId, { is_pin: false })
      );

      return { previousData };
    },
    
    onError: (error, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      console.error('Failed to unpin post:', error);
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

export async function archivePost(postId: string): Promise<{success: boolean, message: string}> {
  console.log('postId', postId);
  const res = await client.delete(`${PostConfig.archivePost}${postId}`);
  return res.data;
}

export function useArchivePost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (postId: string) => archivePost(postId),
    
    onError: (error, postId, context) => {
      console.error('Failed to archive post:', error);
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

export default useUnPinPost;
