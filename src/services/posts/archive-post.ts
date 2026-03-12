import client from 'lib/utils/client';
import { PostConfig } from './config';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';

export async function archivePost(post_id: string) {
  const res = await client.post(
    `${PostConfig.archivePost}/?post_id=${post_id}`,
    null
  );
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

function useArchivePost() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useAppToast();
  return useMutation({
    mutationFn: (postId: string) => archivePost(postId),
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => 
        updatePostInPages(old, postId, { is_archived: true })
      );

      return { previousData };
    },
    
    onError: (error, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      console.error('Failed to archive post:', error);
    },
    
    onSuccess: () => {
      showSuccess('Post added to archive',)      
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
    }
  });
}

export default useArchivePost;

export async function unArchivePost(post_id: string) {
  console.log('😍😍😍😍😍😍😍😍post_id', post_id);
  const res = await client.delete(
    `${PostConfig.archivePost}/?post_id=${post_id}` );
  return res.data;
}

export function useUnArchivePost() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useAppToast();
  return useMutation({
    mutationFn: (postId: string) => unArchivePost(postId),
    
    // ✅ Optimistic update - unarchive shows INSTANTLY!
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => 
        updatePostInPages(old, postId, { is_archived: false })
      );

      return { previousData };
    },
    
    onError: (error, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      console.error('Failed to unarchive post:', error);
    },
    
    onSuccess: () => {
      showSuccess('Post removed from archive',)      
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archivePosts] });
    }
  });
}
