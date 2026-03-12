import { useCallback } from 'react';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type { ContentType, CommentsItemData } from '../types';
import {
  deleteStoryCommentAPI,
  deleteReelsCommentAPI
} from '../services-adapter';

interface UseCommentsDeleteHandlersProps {
  contentType: ContentType;
  contentId: string | number;
  activeCommentMenu: CommentsItemData | null;
  updateState: (patch: any) => void;
  deleteCommentMutation: any;
  refetchComments: () => void;
  wrapperCommentId: number | null;
  handleCloseReplyComments: (commentId: number) => void;
  toggleFeedComents?: (value: number, delta?: number) => void;
  toggleCommentsReel?: (reelId: string, delta?: number) => void;
  toggleCommentStory?: () => void;
}

export function useCommentsDeleteHandlers({
  contentType,
  contentId,
  activeCommentMenu,
  updateState,
  deleteCommentMutation,
  refetchComments,
  wrapperCommentId,
  handleCloseReplyComments,
  toggleFeedComents,
  toggleCommentsReel,
  toggleCommentStory
}: UseCommentsDeleteHandlersProps) {
  const { showError } = useAppToast();
  const handleDeleteComment = useCallback(async () => {
    try {
      if (activeCommentMenu) {
        if (contentType === 'post' && deleteCommentMutation) {
          const commentId = activeCommentMenu.id;
          console.log(`🗑️ Deleting post comment with ID: ${commentId}`);

          // Optimistic update
          updateState((prev: any) => ({
            ...prev,
            comments: {
              ...prev.comments,
              total_comments: Math.max(0, (prev.comments.total_comments || 0) - 1),
              comments: (prev.comments.comments || []).filter(
                (c: any) => c.id !== commentId && c.comment_id !== commentId
              )
            },
            activeCommentMenu: null,
            isVisibleNotice: false
          }));

          toggleFeedComents?.(contentId as number, -1);
          deleteCommentMutation.mutate(
            { commentId, post_id: contentId as number },
            { onSuccess: () => {}, onError: () => refetchComments() }
          );
        } else if (contentType === 'story') {
          const commentId = activeCommentMenu.id;
          console.log(`🗑️ Deleting story comment with ID: ${commentId}`);

          // Optimistic update
          updateState((prev: any) => ({
            ...prev,
            comments: {
              ...prev.comments,
              total_comments: Math.max(0, (prev.comments.total_comments || 0) - 1),
              comments: (prev.comments.comments || []).filter(
                (c: any) => c.id !== commentId && (c.comment_id !== commentId)
              )
            },
            activeCommentMenu: null,
            isVisibleNotice: false
          }));

          toggleCommentStory?.();
          await deleteStoryCommentAPI(commentId);
          console.log(`✅ Story comment ${commentId} deleted successfully`);
          refetchComments();
        } else if (contentType === 'reel') {
          const commentId = activeCommentMenu.id;
          console.log(`🗑️ Deleting reel comment with ID: ${commentId}`);

          // Optimistic update
          updateState((prev: any) => ({
            ...prev,
            comments: {
              ...prev.comments,
              total_comments: Math.max(0, (prev.comments.total_comments || 0) - 1),
              comments: (prev.comments.comments || []).filter(
                (c: any) => c.id !== commentId && (c.comment_id !== commentId)
              )
            },
            activeCommentMenu: null,
            isVisibleNotice: false
          }));

          toggleCommentsReel?.(contentId as string, -1);
          await deleteReelsCommentAPI(commentId);
          console.log(`✅ Reel comment ${commentId} deleted successfully`);
          refetchComments();
        }

        if (wrapperCommentId) {
          handleCloseReplyComments(wrapperCommentId);
        }
      }
    } catch (e: any) {
      console.error('❌ Error delete comment:', e);
      if (e?.response?.data) {
        console.error('   API Error Response:', JSON.stringify(e.response.data, null, 2));
      }
      if (e?.response?.status) {
        console.error('   API Status Code:', e.response.status);
      }
      showError('Failed to delete comment. Please try again.');
    }
  }, [
    activeCommentMenu,
    wrapperCommentId,
    deleteCommentMutation,
    updateState,
    handleCloseReplyComments,
    contentType,
    contentId,
    refetchComments,
    toggleCommentsReel,
    toggleCommentStory
  ]);

  return {
    handleDeleteComment
  };
}

