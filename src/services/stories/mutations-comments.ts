import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { likeStoryComment } from './like-story-comments';
import { unlikeStoryComment } from './unlike-story-comment';

/**
 * ✅ Like Story Comment Mutation
 */
export function useLikeStoryCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number) => likeStoryComment(commentId),
    onSettled: () => {
      // Invalidate story comments queries - use prefix to match all story comment queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStoryComments] });
    }
  });
}

/**
 * ✅ Unlike Story Comment Mutation
 */
export function useUnlikeStoryCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number) => unlikeStoryComment(commentId),
    onSettled: () => {
      // Invalidate story comments queries - use prefix to match all story comment queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStoryComments] });
    }
  });
}

/**
 * ✅ Smart Story Comment Like Toggle
 * Automatically chooses like or unlike based on current state
 */
export function useToggleStoryCommentLikeMutation() {
  const likeMutation = useLikeStoryCommentMutation();
  const unlikeMutation = useUnlikeStoryCommentMutation();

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

/**
 * ✅ Like Story Reply Mutation
 * Note: Stories use the same endpoint for comments and replies
 */
export function useLikeStoryReplyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (replyId: number) => likeStoryComment(replyId),
    onSettled: () => {
      // Invalidate story reply comments queries - use prefix to match all story reply queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStoryComments] });
    }
  });
}

/**
 * ✅ Unlike Story Reply Mutation
 * Note: Stories use the same endpoint for comments and replies
 */
export function useUnlikeStoryReplyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (replyId: number) => unlikeStoryComment(replyId),
    onSettled: () => {
      // Invalidate story reply comments queries - use prefix to match all story reply queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStoryComments] });
    }
  });
}

/**
 * ✅ Smart Story Reply Like Toggle
 * Automatically chooses like or unlike based on current state
 */
export function useToggleStoryReplyLikeMutation() {
  const likeMutation = useLikeStoryReplyMutation();
  const unlikeMutation = useUnlikeStoryReplyMutation();

  return {
    mutate: (replyId: number, currentlyLiked: boolean) => {
      if (currentlyLiked) {
        unlikeMutation.mutate(replyId);
      } else {
        likeMutation.mutate(replyId);
      }
    },
    isPending: likeMutation.isPending || unlikeMutation.isPending
  };
}

