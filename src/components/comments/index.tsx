import React, { memo } from 'react';
import type { CommentsData } from './comment-types';
import CustomComments from 'components/custom-comments';

function Comments({
  sheetRef,
  postId,
  isSheetOpen,
  allowComments = true,
  toggleFeedComents,
  onSheetClose,
  onSheetOpen,
  onOpenComments,
  initialReplyUser,
  highlightCommentId
}: CommentsData) {
  return (
    <CustomComments
      sheetRef={sheetRef}
      contentType="post"
      contentId={postId}
      isSheetOpen={isSheetOpen}
      allowComments={allowComments}
      toggleFeedComents={toggleFeedComents}
      onSheetClose={onSheetClose}
      onSheetOpen={onSheetOpen}
      onOpenComments={onOpenComments}
      initialReplyUser={initialReplyUser}
      highlightCommentId={highlightCommentId}
    />
  );
}

// Memoize Comments component to prevent unnecessary re-renders
// Only re-render when props actually change
export default memo(Comments, (prevProps, nextProps) => {
  // If sheet is closed, only re-render if postId or allowComments changes
  if (!nextProps.isSheetOpen && !prevProps.isSheetOpen) {
    return (
      prevProps.postId === nextProps.postId &&
      prevProps.allowComments === nextProps.allowComments &&
      prevProps.sheetRef === nextProps.sheetRef &&
      prevProps.initialReplyUser === nextProps.initialReplyUser
    );
  }

  // If sheet is open or opening/closing, check all relevant props
  // Ignore toggleFeedComents changes when sheet is open (only used on submit, not during typing)
  return (
    prevProps.postId === nextProps.postId &&
    prevProps.isSheetOpen === nextProps.isSheetOpen &&
    prevProps.allowComments === nextProps.allowComments &&
    prevProps.sheetRef === nextProps.sheetRef &&
    prevProps.onOpenComments === nextProps.onOpenComments &&
    prevProps.initialReplyUser === nextProps.initialReplyUser &&
    prevProps.highlightCommentId === nextProps.highlightCommentId
  );
});

// Re-export types for backward compatibility
export type {
  CommentsData,
  CommentsItemData,
  ReplyCommentItemData,
  ReplyCommentsData,
  CommentMediaSendData
} from './comment-types';
