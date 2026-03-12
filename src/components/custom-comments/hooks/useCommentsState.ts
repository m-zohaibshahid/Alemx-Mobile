import { useState, useCallback, useRef } from 'react';
import type { CommentsState, CommentsSort, ContentType } from '../types';

const getInitialSort = (contentType: ContentType): CommentsSort => {
  return contentType === 'reel' ? 'hybrid' : 'newest';
};

export function useCommentsState(
  contentType: ContentType,
  initialReplyUser?: { id: number; name: string } | null
) {
  const [state, setState] = useState<CommentsState>({
    activeReplyUser: initialReplyUser || null,
    valueComment: '',
    activeCommentMenu: null,
    isVisibleNotice: false,
    showCopiedModal: false,
    expandedComments: [],
    visibleRepliesCount: {},
    isOpenFilterMenu: false,
    sort: getInitialSort(contentType),
    comments: { total_comments: 0, comments: [] },
    replyComments: [],
    replyVersion: 0,
    selectedUser: null,
    mediaFileSend: null,
    isEmojiPickerShowing: false,
    isLoadingUpload: false,
    activeEditComment: null,
    wrapperCommentId: null
  });

  const updateState = useCallback((patch: Partial<CommentsState>) => {
    setState(prev => ({ ...prev, ...patch }));
  }, []);

  // Refs to prevent handler recreation during typing
  const mediaFileSendRef = useRef(state.mediaFileSend);
  const isLoadingUploadRef = useRef(state.isLoadingUpload);
  const activeReplyUserRef = useRef(state.activeReplyUser);
  const activeEditCommentRef = useRef(state.activeEditComment);

  // Keep refs in sync with state
  const syncRefs = useCallback(() => {
    mediaFileSendRef.current = state.mediaFileSend;
    isLoadingUploadRef.current = state.isLoadingUpload;
    activeReplyUserRef.current = state.activeReplyUser;
    activeEditCommentRef.current = state.activeEditComment;
  }, [state.mediaFileSend, state.isLoadingUpload, state.activeReplyUser, state.activeEditComment]);

  return {
    state,
    setState,
    updateState,
    refs: {
      mediaFileSendRef,
      isLoadingUploadRef,
      activeReplyUserRef,
      activeEditCommentRef
    },
    syncRefs
  };
}

