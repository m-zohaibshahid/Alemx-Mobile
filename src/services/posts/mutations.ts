import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { likePost as likePostAPI } from './like-post';
import { unlikePost as unlikePostAPI } from './unlike-post';
import { savePost as savePostAPI } from './save-post';
import { unSavePost as unsavePostAPI } from './unsave-post';
import { deletePost as deletePostAPI } from './delete-post';
import { deleteFeedPost as deleteFeedPostAPI } from './delete-feed-post';
import { addReactionToPost as addReactionAPI } from './add-reaction-to-post';
import { deleteReactionFromPost as deleteReactionAPI } from './delete-reaction-from-post';
import type { ReactionsPost } from './get-reactions-post';
import { reportPost as reportPostAPI } from './report-post';
import { createPostComment as createCommentAPI } from './create-comment';
import { createReplyPostComment as createReplyCommentAPI } from './create-reply-comment';
import { deletePostComment as deleteCommentAPI } from './delete-comment';
import { likePostComment as likeCommentAPI } from './like-comment';
import { unlikePostComment as unlikeCommentAPI } from './unlike-comment';
import { editPosComment as editCommentAPI } from './edit-comment';
import { editPost as editPostAPI } from './edit-post';
import { uploadCommentsImage as uploadCommentsImageAPI } from './upload-comments-image';
import { countSharePost as countSharePostAPI } from './count-share-post';
import { fetchSharePostLink as fetchSharePostLinkAPI } from './get-share-link';
import { addPostToMyFeed as addPostToMyFeedAPI } from './add-to-my-feed';
import { repostPost as repostPostAPI } from './repost-post';
import { getOnePost } from './get-one-post';
import type { EditPostDataSend } from 'types/services/post';

type PostUpdater<T = any> = Partial<T> | ((post: T) => T);

const clonePostsContainer = (page: any, updatedPosts: any[]) => {
  if (Array.isArray(page?.data?.posts?.data)) {
    return {
      ...page,
      data: {
        ...page.data,
        posts: {
          ...page.data.posts,
          data: updatedPosts
        }
      }
    };
  }

  if (Array.isArray(page?.posts?.data)) {
    return {
      ...page,
      posts: {
        ...page.posts,
        data: updatedPosts
      }
    };
  }

  if (Array.isArray(page?.data?.posts)) {
    return {
      ...page,
      data: {
        ...page.data,
        posts: updatedPosts
      }
    };
  }

  if (Array.isArray(page?.posts)) {
    return {
      ...page,
      posts: updatedPosts
    };
  }

  return page;
};

const getPostsArray = (page: any): any[] | null => {
  if (Array.isArray(page?.data?.posts?.data)) {
    return page.data.posts.data;
  }
  if (Array.isArray(page?.posts?.data)) {
    return page.posts.data;
  }
  if (Array.isArray(page?.data?.posts)) {
    return page.data.posts;
  }
  if (Array.isArray(page?.posts)) {
    return page.posts;
  }
  return null;
};

const updatePostInPages = (oldData: any, postId: number | string, updates: PostUpdater) => {
  if (!oldData?.pages) return oldData;

  const applyUpdate =
    typeof updates === 'function' ? updates : (post: any) => ({ ...post, ...updates });

  return {
    ...oldData,
    pages: oldData.pages.map((page: any) => {
      const posts = getPostsArray(page);
      if (!posts) {
        return page;
      }

      const updatedPosts = posts.map((post: any) => {
        const matchesById = post?.id === postId || String(post?.id) === String(postId);
        const matchesByPostId = post?.post_id === postId || String(post?.post_id) === String(postId);

        if (matchesById || matchesByPostId) {
          return applyUpdate(post);
        }
        return post;
      });

      return clonePostsContainer(page, updatedPosts);
    })
  };
};

// ============================================
// LIKE/UNLIKE POST MUTATIONS
// ============================================

export function useLikePostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => likePostAPI(postId),

    onMutate: async (postId: number) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
        updatePostInPages(old, postId, (post: any) => ({
          ...post,
          is_liked: true,
          total_likes: (post?.total_likes ?? 0) + 1
        }))
      );

      return { previousData };
    },

    onError: (err: any, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }

      const errorMessage = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to like post';
      console.log(errorMessage);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
    }
  });
}

export function useUnlikePostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => unlikePostAPI(postId),

    onMutate: async (postId: number) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
        updatePostInPages(old, postId, (post: any) => ({
          ...post,
          is_liked: false,
          total_likes: Math.max(0, (post?.total_likes ?? 1) - 1)
        }))
      );

      return { previousData };
    },

    onError: (err: any, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }

      const errorMessage = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to unlike post';
      console.log(errorMessage);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
    }
  });
}

// ============================================
// SAVE/UNSAVE POST MUTATIONS
// ============================================

export function useSavePostMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useAppToast();

  return useMutation({
    mutationFn: (postId: string) => savePostAPI(postId),

    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
        updatePostInPages(old, postId, { is_saved: true })
      );

      return { previousData };
    },

    onError: (err, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      showError('Failed to save post');
    },

    onSuccess: () => {
      showSuccess('Post saved successfully');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.savePosts] });
    }
  });
}

export function useUnsavePostMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useAppToast();

  return useMutation({
    mutationFn: (postId: string) => unsavePostAPI(postId),

    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
        updatePostInPages(old, postId, { is_saved: false })
      );

      return { previousData };
    },

    onError: (err, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      showError('Failed to unsave post');
    },

    onSuccess: () => {
      showSuccess('Post removed from saved');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.savePosts] });
    }
  });
}

// ============================================
// DELETE POST MUTATION
// ============================================

export function useDeletePostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => deletePostAPI(postId),

    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      // ✅ Remove post from cache IMMEDIATELY using helper function
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => {
        if (!old?.pages) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => {
            const posts = getPostsArray(page);
            if (!Array.isArray(posts)) return page;

            // Filter out the deleted post by matching both id and post_id
            const filteredPosts = posts.filter((post: any) => {
              const matchesById = post?.id === postId || String(post?.id) === String(postId);
              const matchesByPostId = post?.post_id === postId || String(post?.post_id) === String(postId);
              return !matchesById && !matchesByPostId;
            });

            return clonePostsContainer(page, filteredPosts);
          })
        };
      });

      return { previousData };
    },

    onError: (err: any, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to delete post';
      console.log(errorMessage);
    },

    onSuccess: () => {
      // Don't invalidate on success - optimistic update already handled it
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
    }
  });
}

export function useDeleteFeedPostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => deleteFeedPostAPI(postId),

    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      // ✅ Remove post from cache IMMEDIATELY using helper function
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => {
        if (!old?.pages) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => {
            const posts = getPostsArray(page);
            if (!Array.isArray(posts)) return page;

            // Filter out the deleted post by matching post_id (string)
            const filteredPosts = posts.filter((post: any) => {
              const matchesByPostId = post?.post_id === postId || String(post?.post_id) === String(postId);
              const matchesById = post?.id === postId || String(post?.id) === String(postId);
              return !matchesByPostId && !matchesById;
            });

            return clonePostsContainer(page, filteredPosts);
          })
        };
      });

      return { previousData };
    },

    onError: (err, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      console.log('Failed to delete post');
    },

    onSuccess: () => {
      // Don't invalidate on success - optimistic update already handled it
    }
  });
}

// ============================================
// REACTION MUTATIONS
// ============================================

export function useAddReactionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, reaction }: { postId: number; reaction: string }) =>
      addReactionAPI({ post_id: postId, reaction }),

    // Optimistic update - instantly show reaction before API call
    onMutate: async ({ postId, reaction }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: [QUERY_KEYS.getReactionsPost, postId]
      });

      // Snapshot the previous value
      const previousReactions = queryClient.getQueryData<ReactionsPost>([
        QUERY_KEYS.getReactionsPost,
        postId
      ]);

      // Optimistically update to the new value
      if (previousReactions) {
        // If user already has this reaction, don't add it optimistically
        // (might be a toggle - let API handle it)
        if (previousReactions.my_reaction === reaction) {
          return { previousReactions };
        }

        // Remove old reaction if exists
        let updatedReactions = previousReactions.reactions.map((r) => {
          // If user had a different reaction, decrement it
          if (previousReactions.my_reaction && r.reaction === previousReactions.my_reaction) {
            return { ...r, reaction_count: Math.max(0, r.reaction_count - 1) };
          }
          return r;
        }).filter((r) => r.reaction_count > 0);

        // Add or increment the new reaction
        const existingReaction = updatedReactions.find((r) => r.reaction === reaction);
        if (existingReaction) {
          updatedReactions = updatedReactions.map((r) =>
            r.reaction === reaction
              ? { ...r, reaction_count: r.reaction_count + 1 }
              : r
          );
        } else {
          updatedReactions = [
            ...updatedReactions,
            { reaction, reaction_count: 1 }
          ];
        }

        queryClient.setQueryData<ReactionsPost>(
          [QUERY_KEYS.getReactionsPost, postId],
          {
            ...previousReactions,
            reactions: updatedReactions,
            reactions_count: updatedReactions.reduce((sum, r) => sum + r.reaction_count, 0),
            my_reaction: reaction
          }
        );
      }

      // Return a context object with the snapshotted value
      return { previousReactions };
    },

    // Update with API response on success
    onSuccess: (data, variables) => {
      // If API returns updated reactions data, use it directly
      if (data && typeof data === 'object' && 'reactions' in data && Array.isArray((data as any).reactions)) {
        queryClient.setQueryData<ReactionsPost>(
          [QUERY_KEYS.getReactionsPost, variables.postId],
          data as ReactionsPost
        );
      }
      // If API doesn't return reactions, keep optimistic update
      // Don't invalidate immediately to prevent race condition
      // The optimistic update is accurate and will persist
      // Background sync happens naturally when component refocuses or user navigates
    },

    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, variables, context) => {
      if (context?.previousReactions) {
        queryClient.setQueryData(
          [QUERY_KEYS.getReactionsPost, variables.postId],
          context.previousReactions
        );
      }
    }
  });
}

export function useDeleteReactionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => deleteReactionAPI(postId),

    onSettled: (data, error, postId) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.getReactionsPost, postId]
      });
    }
  });
}

// ============================================
// REPORT POST MUTATION
// ============================================

export function useReportPostMutation() {
  const { showSuccess, showError } = useAppToast();
  return useMutation({
    mutationFn: (data: { content_type: string; content_id: number; report: string }) =>
      reportPostAPI(data),

    onSuccess: () => {
      showSuccess('Report sent successfully');
    },

    onError: () => {
    console.log('Failed to send report');
    }
  });
}

// ============================================
// COMMENT MUTATIONS
// ============================================

export function useCreateCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { post_id: number; content: string; media_ids?: number[] }) =>
      createCommentAPI(data),

    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.getPostComments, data.post_id] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.getPostComments, data.post_id]);

      // Update comment count in feed
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
        updatePostInPages(old, data.post_id, {
          total_comments: (old?.pages?.[0]?.data?.posts?.find((p: any) => p.id === data.post_id)?.total_comments || 0) + 1
        })
      );

      return { previousData };
    },

    onError: (err, data, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.getPostComments, data.post_id], context.previousData);
      }
      // Rollback comment count
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
        updatePostInPages(old, data.post_id, {
          total_comments: Math.max(0, (old?.pages?.[0]?.data?.posts?.find((p: any) => p.id === data.post_id)?.total_comments || 1) - 1)
        })
      );
      console.log('Failed to post comment');
    },

    onSuccess: () => {
      console.log('Comment posted successfully');
    },

    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getPostComments, variables.post_id] });
    }
  });
}

export function useCreateReplyCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { post_id: number; content: string; comment_id: number; media_ids?: number[] }) =>
      createReplyCommentAPI(data),

    onSuccess: () => {
    
    },

    onError: () => {
      console.log('Failed to post reply');
    },

    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getReplyComments, variables.comment_id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getPostComments] });
    }
  });
}

export function useEditCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { comment_id: number; content: string; image_id: number | null }) =>
      editCommentAPI(data),

    onSuccess: () => {
    
    },

    onError: () => {
      console.log('Failed to update comment');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getPostComments] });
    }
  });
}

type DeleteCommentPayload = number | { commentId: number; post_id?: number };

export function useDeleteCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DeleteCommentPayload) =>
      deleteCommentAPI(typeof payload === 'number' ? payload : payload.commentId),

    onMutate: async (payload: DeleteCommentPayload) => {
      const commentId = typeof payload === 'number' ? payload : payload.commentId;
      const postId = typeof payload === 'object' ? payload.post_id : undefined;

      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.getPostComments] });

      const previousData = queryClient.getQueryData([QUERY_KEYS.getPostComments]);

      queryClient.setQueriesData({ queryKey: [QUERY_KEYS.getPostComments] }, (old: any) => {
        if (!old?.pages) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            comments: (page.comments || []).filter(
              (comment: any) => comment.comment_id !== commentId && comment.id !== commentId
            )
          }))
        };
      });

      if (postId != null) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
          updatePostInPages(old, postId, {
            total_comments: Math.max(
              0,
              (old?.pages?.[0]?.data?.posts?.find((p: any) => p.id === postId)?.total_comments ?? 1) - 1
            )
          })
        );
      }

      return { previousData, postId };
    },

    onError: (err, payload, context) => {
      const commentId = typeof payload === 'number' ? payload : payload.commentId;
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.getPostComments], context.previousData);
      }
      if (context?.postId != null) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) =>
          updatePostInPages(old, context.postId, {
            total_comments: (old?.pages?.[0]?.data?.posts?.find((p: any) => p.id === context.postId)?.total_comments ?? 0) + 1
          })
        );
      }
      console.log('Failed to delete comment');
    },

    onSuccess: () => {
      console.log('Comment deleted successfully');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getPostComments] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
    }
  });
}

export function useLikeCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number) => likeCommentAPI(commentId),

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getPostComments] });
    }
  });
}

export function useUnlikeCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number) => unlikeCommentAPI(commentId),

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getPostComments] });
    }
  });
}

// ============================================
// HELPER: Smart Toggle Mutations
// ============================================

/**
 * ✅ Smart Like/Unlike Toggle
 * Automatically chooses like or unlike based on current state
 */
type ToggleLikeCallbacks = {
  onError?: (error: unknown) => void;
  onSuccess?: () => void;
};

export function useToggleLikeMutation() {
  const likeMutation = useLikePostMutation();
  const unlikeMutation = useUnlikePostMutation();

  return {
    mutate: (
      postId: number,
      currentlyLiked: boolean,
      callbacks?: ToggleLikeCallbacks
    ) => {
      const mutation = currentlyLiked ? unlikeMutation : likeMutation;

      mutation.mutate(postId, {
        onSuccess: () => {
          callbacks?.onSuccess?.();
        },
        onError: (error) => {
          callbacks?.onError?.(error);
        }
      });
    },
    isPending: likeMutation.isPending || unlikeMutation.isPending,
    isError: likeMutation.isError || unlikeMutation.isError
  };
}

/**
 * ✅ Smart Save/Unsave Toggle
 */
export function useToggleSaveMutation() {
  const saveMutation = useSavePostMutation();
  const unsaveMutation = useUnsavePostMutation();

  return {
    mutate: (postId: string, currentlySaved: boolean) => {
      if (currentlySaved) {
        unsaveMutation.mutate(postId);
      } else {
        saveMutation.mutate(postId);
      }
    },
    isPending: saveMutation.isPending || unsaveMutation.isPending
  };
}

/**
 * ✅ Smart Comment Like Toggle
 */
export function useToggleCommentLikeMutation() {
  const likeMutation = useLikeCommentMutation();
  const unlikeMutation = useUnlikeCommentMutation();

  return {
    mutate: (commentId: number, currentlyLiked: boolean) => {
      if (currentlyLiked) {
        unlikeMutation.mutate(commentId);
      } else {
        likeMutation.mutate(commentId);
      }
    },
    isPending: likeMutation.isPending || unlikeMutation.isPending
  };
}

// ============================================
// EDIT POST MUTATION
// ============================================

export function useEditPostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, postId }: { data: EditPostDataSend; postId: number }) =>
      editPostAPI(data, postId),

    // ✅ Optimistic update: Update post in feed cache immediately
    onMutate: async ({ data, postId }) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousFeedData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);
      queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => {
        if (!old?.pages) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => {
            const posts = getPostsArray(page);
            if (!Array.isArray(posts)) return page;

            // Update the post if it exists in this page
            const updatedPosts = posts.map((post: any) => {
              const matchesById = post?.id === postId || String(post?.id) === String(postId);
              const matchesByPostId = post?.post_id === postId || String(post?.post_id) === String(postId);

              if (matchesById || matchesByPostId) {
                // Return updated post with new caption and allow_comments
                return {
                  ...post,
                  caption: data.caption || post.caption,
                  allow_comments: data.allow_comments ?? post.allow_comments,
                  hashtags: data.hashtags || post.hashtags || [],
                  updated: new Date().toISOString(),
                  _optimisticEdit: true // Mark for replacement with real data
                };
              }
              return post;
            });

            return clonePostsContainer(page, updatedPosts);
          })
        };
      });

      return { previousFeedData };
    },

    // ✅ On success: Fetch updated post and replace optimistic update
    onSuccess: async (response, { postId }) => {
      try {
        // Fetch the full updated post from API
        const postResponse = await getOnePost(Number(postId));
        const updatedPost = postResponse?.data?.post;

        if (updatedPost) {
          // Replace optimistic post with real updated post and move to top of feed
          queryClient.setQueryData([QUERY_KEYS.feedPosts], (old: any) => {
            if (!old || !Array.isArray(old.pages)) return old;

            const updatedPostId = updatedPost.id || updatedPost.post_id;
            let foundPost = false;
            let postToMove: any = null;

            // First pass: find and remove the post from all pages
            const updatedPages = old.pages.map((page: any) => {
              const posts = getPostsArray(page);
              if (!Array.isArray(posts)) return page;

              // Find and remove the post
              const updatedPosts = posts.filter((post: any) => {
                const matchesById = post?.id === updatedPostId || String(post?.id) === String(updatedPostId);
                const matchesByPostId = post?.post_id === updatedPostId || String(post?.post_id) === String(updatedPostId);

                if (matchesById || matchesByPostId) {
                  foundPost = true;
                  postToMove = updatedPost; // Use the real updated post
                  return false; // Remove from current position
                }

                return true; // Keep other posts
              });

              return clonePostsContainer(page, updatedPosts);
            });

            // If post was found, move it to the top of the first page
            if (foundPost && postToMove) {
              const firstPage = updatedPages[0];
              const existingPosts = getPostsArray(firstPage) || [];

              // Add updated post to the beginning of first page
              const updatedFirstPage = clonePostsContainer(firstPage, [postToMove, ...existingPosts]);

              return {
                ...old,
                pages: [updatedFirstPage, ...updatedPages.slice(1)]
              };
            }

            // If post wasn't found, just return updated pages (shouldn't happen)
            return {
              ...old,
              pages: updatedPages
            };
          });
        }
      } catch (error) {
        console.log('Failed to fetch updated post:', error);
        // If fetching fails, invalidate to refetch
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      }

      // Invalidate other queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.photosPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.videosPosts] });
    },

    // ✅ On error: Rollback optimistic update (toast handled at screen level)
    onError: (error, variables, context) => {
      // Rollback to previous state
      if (context?.previousFeedData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousFeedData);
      }
      console.log('Edit post failed:', error);
    }
  });
}

// ============================================
// UPLOAD COMMENT IMAGE MUTATION
// ============================================

export function useUploadCommentImageMutation() {
  return useMutation({
    mutationFn: (formData: FormData) => uploadCommentsImageAPI(formData),

    onError: () => {
      console.log('Failed to upload image');
    }
  });
}

// ============================================
// SHARE POST MUTATIONS
// ============================================

export function useCountSharePostMutation() {
  return useMutation({
    mutationFn: (postId: string) => countSharePostAPI(postId),

    onError: () => {
    console.log('Failed to count share');
    }
  });
}

export function useFetchShareLinkMutation() {
  return useMutation({
    mutationFn: (postId: string) => fetchSharePostLinkAPI(postId),

    onError: () => {
      console.log('Failed to get share link');
    }
  });
}

// ============================================
// REPOST/ADD TO FEED MUTATIONS
// ============================================

export function useRepostPostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => repostPostAPI(postId),

    onSuccess: () => {
      console.log('Post reposted successfully');
    },

    onError: () => {
      console.log('Failed to repost');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userPosts] });
    }
  });
}

export function useAddToMyFeedMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => addPostToMyFeedAPI(postId),

    // ✅ Optimistic update - post appears in feed instantly!
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.feedPosts] });
      const previousData = queryClient.getQueryData([QUERY_KEYS.feedPosts]);

      console.log('Post added to your feed');

      return { previousData };
    },

    onError: (err, postId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([QUERY_KEYS.feedPosts], context.previousData);
      }
      console.log('Failed to add to feed');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedPosts] });
    }
  });
}

