import React, { useCallback, useMemo, memo, useState } from 'react';
import { View, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import CommentHeader from 'components/comments/comment-header';
import CommentSkeleton from 'components/comments/comment-skeleton';
import CommentRow from 'components/comments/comment-row';

import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';

import FlagIcon from 'assets/svgs/flag.svg';
import BlockIcon from 'assets/svgs/block.svg';

import type { CustomCommentsData, CommentsItemData } from './types';
import {
  useCommentsQuery,
  useCreateComment,
  useCreateReply,
  useDeleteComment,
  useToggleLike,
  useToggleStoryReplyLike,
  useEditComment,
  useReportComment,
  useUploadImage,
  createCommentAPI,
  createReplyAPI,
  deleteStoryCommentAPI,
  deleteReelsCommentAPI,
  editCommentAPI,
  reportCommentAPI
} from './services-adapter';

import { sheetHeight, screenHeight } from '../comments/comment-utils';
import type { CommentsSort as CommentsSortBase } from '../comments/comment-types';
import ViewMediaPopup from 'components/view-media-popup';
import useUser from 'store/user';

// Import extracted components
import CommentsList from './components/CommentsList';
import CommentsInputSection from './components/CommentsInputSection';
import CommentsModals from './components/CommentsModals';

// Import hooks
import { useCommentsState } from './hooks/useCommentsState';
import { useCommentsRefs } from './hooks/useCommentsRefs';
import { useCommentsLikeTracking } from './hooks/useCommentsLikeTracking';
import { useCommentsHandlers } from './hooks/useCommentsHandlers';
import { useCommentsLikeHandlers } from './hooks/useCommentsLikeHandlers';
import { useCommentsDeleteHandlers } from './hooks/useCommentsDeleteHandlers';
import { useCommentsReportHandlers } from './hooks/useCommentsReportHandlers';
import { useCommentsEmojiHandlers } from './hooks/useCommentsEmojiHandlers';
import { useCommentsReplyHandlers } from './hooks/useCommentsReplyHandlers';
import { useCommentsNavigation } from './hooks/useCommentsNavigation';
import { useCommentsData } from './hooks/useCommentsData';
import { useCommentsKeyboard } from './hooks/useCommentsKeyboard';

function CustomComments({
  sheetRef,
  contentType,
  contentId,
  isSheetOpen,
  allowComments = true,
  toggleFeedComents,
  toggleCommentsReel,
  toggleCommentStory,
  onSheetClose,
  onDismiss,
  onSheetOpen,
  onOpenComments,
  initialReplyUser,
  highlightCommentId
}: CustomCommentsData) {
  const { showError } = useAppToast();
  const user = useUser(state => state.user);
  const [commentMediaPopupVisible, setCommentMediaPopupVisible] = useState(false);
  const [commentMediaUrl, setCommentMediaUrl] = useState<string | null>(null);

  // State management
  const { state, setState, updateState } = useCommentsState(contentType, initialReplyUser);

  // ✅ Keep internal reply target in sync with prop for already-mounted components (Reels/Posts)
  React.useEffect(() => {
    if (initialReplyUser) {
      updateState({ activeReplyUser: initialReplyUser });
    } else if (isSheetOpen === false) {
      // Clear local state when sheet is explicitly closed
      updateState({ activeReplyUser: null });
    }
  }, [initialReplyUser, isSheetOpen, updateState]);

  const {
    activeReplyUser,
    activeCommentMenu,
    isVisibleNotice,
    showCopiedModal,
    expandedComments,
    visibleRepliesCount,
    isOpenFilterMenu,
    sort,
    comments,
    replyComments,
    replyVersion,
    mediaFileSend,
    isEmojiPickerShowing,
    isLoadingUpload,
    activeEditComment,
    wrapperCommentId
  } = state;

  // Refs and tracking
  const commentsRefs = useCommentsRefs();
  const likeTracking = useCommentsLikeTracking();

  // Data fetching
  const commentsQuery = useCommentsQuery(contentType, contentId, sort, isSheetOpen);
  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } = commentsQuery;

  // Mutations
  const createCommentMutation = useCreateComment(contentType);
  const createReplyMutation = useCreateReply(contentType);
  const deleteCommentMutation = useDeleteComment(contentType);
  const editCommentMutation = useEditComment(contentType);
  const toggleCommentLikeMutation = useToggleLike(contentType);
  const toggleStoryReplyLikeMutation = contentType === 'story' ? useToggleStoryReplyLike() : null;
  const reportCommentMutation = useReportComment(contentType);
  const uploadCommentImageMutation = useUploadImage();

  // Refetch function
  const refetchComments = useCallback(() => {
    if (contentType === 'post') {
      return (commentsQuery as any).refetchPostComments?.();
    } else if (contentType === 'reel') {
      return (commentsQuery as any).refetchReelsComments?.();
    } else {
      return (commentsQuery as any).refetchStoryComments?.();
    }
  }, [contentType, commentsQuery]);

  // Reply state management
  const setReplyCommentsState = useCallback(
    (updater: any) => {
      setState(prev => {
        const nextValue =
          typeof updater === 'function' ? (updater as any)(prev.replyComments) : updater;
        return { ...prev, replyComments: nextValue };
      });
    },
    [setState]
  );

  // When opening from notification (e.g. "replied your post"), expand the highlighted comment
  const highlightAppliedRef = React.useRef(false);
  React.useEffect(() => {
    if (!highlightCommentId || !isSheetOpen || !data?.pages?.length) return;
    const highlightId = parseInt(highlightCommentId, 10);
    if (Number.isNaN(highlightId)) return;
    if (highlightAppliedRef.current) return;
    highlightAppliedRef.current = true;
    setState(prev =>
      prev.expandedComments.includes(highlightId)
        ? prev
        : { ...prev, expandedComments: [...prev.expandedComments, highlightId] }
    );
  }, [highlightCommentId, isSheetOpen, data?.pages?.length, setState]);

  // Keyboard handling
  const { keyboardHeight, isKeyboardVisible } = useCommentsKeyboard(isSheetOpen);

  // Report sheet ref
  const reportRef = React.useRef<BottomSheetModal>(null);

  // Reply handlers
  const {
    handleFetchReplyComments,
    handleCloseReplyComments,
    activeReplyComments,
    repliesQuery
  } = useCommentsReplyHandlers({
    contentType,
    expandedComments,
    replyComments,
    setState,
    setReplyCommentsState,
    toggleExpandComment: (id: number) => {
      setState(prev => ({
        ...prev,
        expandedComments: prev.expandedComments.includes(id)
          ? prev.expandedComments.filter(i => i !== id)
          : [...prev.expandedComments, id]
      }));
    },
    updateState
  });

  // Main handlers
  const handlers = useCommentsHandlers({
    state,
    setState,
    updateState,
    contentType,
    contentId,
    sheetRef,
    commentsRefs,
    toggleFeedComents,
    toggleCommentsReel,
    toggleCommentStory,
    createCommentMutation,
    createReplyMutation,
    deleteCommentMutation,
    editCommentMutation,
    uploadCommentImageMutation,
    refetchComments,
    createCommentAPI,
    createReplyAPI,
    deleteStoryCommentAPI,
    deleteReelsCommentAPI,
    editCommentAPI,
    setReplyCommentsState
  });

  // Like handlers
  const { handleLikeCommentsToggle, handleLikeReplyCommentsToggle } = useCommentsLikeHandlers({
    contentType,
    comments: comments.comments,
    setState,
    setReplyCommentsState,
    toggleCommentLikeMutation,
    toggleStoryReplyLikeMutation,
    commentClickCountsRef: likeTracking.commentClickCountsRef,
    commentInitialStateRef: likeTracking.commentInitialStateRef,
    replyClickCountsRef: likeTracking.replyClickCountsRef,
    replyInitialStateRef: likeTracking.replyInitialStateRef
  });

  // Delete handlers
  const { handleDeleteComment } = useCommentsDeleteHandlers({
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
  });

  // Report handlers
  const handleOpenReportSheet = useCallback(
    (comment?: CommentsItemData) => {
      if (comment) {
        updateState({ activeCommentMenu: comment });
      }
      reportRef.current?.present();
    },
    [updateState]
  );

  const handleOpenReportSheetFromPopup = useCallback(() => {
    if (activeCommentMenu) {
      reportRef.current?.present();
    }
  }, [activeCommentMenu]);

  const handleCloseReportSheet = useCallback(() => {
    if (reportRef?.current) {
      reportRef.current.dismiss();
    }
    // ✅ Dismiss main comments sheet when report is cancelled
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  const { handleSendReport } = useCommentsReportHandlers({
    contentType,
    activeCommentMenu,
    reportCommentMutation,
    handleCloseReportSheet,
    updateState
  });

  // Emoji handlers
  const {
    handleEmojiPicker,
    handleCloseEmojiWindow,
    handleEmojiSelect,
    setValueCommentState,
    emojiOverlayState
  } = useCommentsEmojiHandlers({
    contentType,
    contentId,
    activeReplyUser,
    activeReplyUserRef: commentsRefs.chatInputRef as any,
    updateState,
    createCommentMutation,
    createReplyMutation,
    refetchComments,
    chatInputRef: commentsRefs.chatInputRef,
    insertEmojiRef: commentsRefs.insertEmojiRef,
    emojiOverlayStateRef: commentsRefs.emojiOverlayStateRef,
    isEmojiPickerShowing,
    inputValueRef: commentsRefs.inputValueRef,
    emojiOverlayKeyRef: commentsRefs.emojiOverlayKeyRef
  });

  // Navigation
  const { handleRedirectToProfileUser } = useCommentsNavigation({
    sheetRef,
    handleSheetDismiss: handlers.handleSheetDismiss
  });

  // Data processing effects
  useCommentsData({
    contentType,
    isSheetOpen,
    data,
    replyComments,
    repliesQuery,
    activeReplyComments,
    setState,
    setReplyCommentsState,
    repliesByCommentRef: commentsRefs.repliesByCommentRef,
    sort,
    refetchComments
  });

  // UI handlers
  const handleShowCopiedModal = useCallback(() => {
    updateState({ showCopiedModal: true });
  }, [updateState]);

  const handleCloseCopiedModal = useCallback(() => {
    updateState({ showCopiedModal: false });
  }, [updateState]);

  const handleSetIsVisibleNotice = useCallback(
    (value: boolean) => {
      updateState({ isVisibleNotice: value });
    },
    [updateState]
  );

  const handleRemoveMediaFile = useCallback(() => {
    updateState({ mediaFileSend: null });
  }, [updateState]);

  const handleCloseActiveReplyUser = useCallback(() => {
    updateState({ activeReplyUser: null });
  }, [updateState]);

  const handleUserSelect = useCallback(() => {
    // CommentInput handles internally
  }, []);

  const handleOnPress = useCallback(() => {
    updateState({
      activeCommentMenu: null,
      isOpenFilterMenu: false,
      wrapperCommentId: null
    });
  }, [updateState]);

  const handleOnLongPress = useCallback(
    (item: CommentsItemData, commentId?: number) => {
      setState(prev => ({
        ...prev,
        activeCommentMenu: item,
        isOpenFilterMenu: false,
        wrapperCommentId: commentId ?? prev.wrapperCommentId
      }));
    },
    [setState]
  );

  const handleToggleFilterMenu = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpenFilterMenu: !prev.isOpenFilterMenu,
      activeCommentMenu: null
    }));
  }, [setState]);

  const setVisibleRepliesCountFor = useCallback(
    (commentId: number, count: number) => {
      setState(prev => ({
        ...prev,
        visibleRepliesCount: {
          ...prev.visibleRepliesCount,
          [commentId]: count
        }
      }));
    },
    [setState]
  );

  const loadMoreComments = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const keyExtractor = useCallback((item: CommentsItemData) => String(item.id), []);

  // Memoized comments list
  const memoizedComments = useMemo(() => comments.comments || [], [comments.comments]);

  const memoizedExtraData = useMemo(
    () => [expandedComments, visibleRepliesCount, activeCommentMenu?.id, replyVersion],
    [expandedComments, visibleRepliesCount, activeCommentMenu?.id, replyVersion]
  );

  // Update otherCommentsBtns with report handler
  const otherCommentsBtns = useMemo(
    () => [
      {
        icon: <FlagIcon color='#717171' />,
        text: 'Report',
        onPress: handleOpenReportSheetFromPopup
      },
      {
        icon: <BlockIcon color='#717171' />,
        text: 'Block'
      }
    ],
    [handleOpenReportSheetFromPopup]
  );

  // Comment attachment tap: photo/video → ViewMediaPopup (same as post; video opens VideoPostModal inside), document → open URL
  const handleCommentMediaPress = useCallback(
    (url: string, type: 'photo' | 'video' | 'document') => {
      if (type === 'document') {
        Linking.openURL(url).catch(() => showError('Could not open link'));
        return;
      }
      setCommentMediaUrl(url);
      setCommentMediaPopupVisible(true);
    },
    [showError]
  );

  const closeCommentMediaPopup = useCallback(() => {
    setCommentMediaPopupVisible(false);
    setCommentMediaUrl(null);
  }, []);

  // Render comment item
  const renderComment = useCallback(
    ({ item }: { item: CommentsItemData }) => {
      const isOptimistic = (item as any)?._optimistic || item.id?.toString().startsWith('temp-');
      const repliesForComment = commentsRefs.repliesByCommentRef.current.get(item.id) ?? [];
      const visibleCount = visibleRepliesCount[item.id] || REPLY_COMMENTS_LIMIT;
      const isExpanded = expandedComments.includes(item.id);

      return (
        <CommentRow
          key={item.id}
          comment={item}
          isOptimistic={isOptimistic}
          replies={repliesForComment}
          visibleCount={visibleCount}
          isExpanded={isExpanded}
          onToggleExpand={(id: number) => {
            setState(prev => ({
              ...prev,
              expandedComments: prev.expandedComments.includes(id)
                ? prev.expandedComments.filter(i => i !== id)
                : [...prev.expandedComments, id]
            }));
          }}
          onSetVisibleCount={setVisibleRepliesCountFor}
          onFetchReplies={handleFetchReplyComments}
          onLikeComment={handleLikeCommentsToggle}
          onReply={handlers.handleReply}
          onNavigateProfile={handleRedirectToProfileUser}
          onLongPress={handleOnLongPress}
          onPress={handleOnPress}
          onLikeReply={(commentId: number, replyId: number, isLiked: boolean) => {
            handleLikeReplyCommentsToggle(replyId, isLiked);
          }}
          onDeleteComment={async (commentId: number) => {
            // Ensure sheet is open when returning from CommentActions
            if (sheetRef?.current) {
              sheetRef.current.present();
            }

            // Optimistic update: remove comment immediately from UI
            setState(prev => ({
              ...prev,
              comments: {
                ...prev.comments,
                total_comments: Math.max(0, (prev.comments.total_comments || 0) - 1),
                comments: (prev.comments.comments || []).filter(
                  c => c.id !== commentId && (c.comment_id !== commentId)
                )
              },
              activeCommentMenu: null,
              isVisibleNotice: false
            }));

            try {
              if (contentType === 'post' && deleteCommentMutation) {
                toggleFeedComents?.(contentId as number, -1);
                deleteCommentMutation.mutate(
                  { commentId, post_id: contentId as number },
                  { onSuccess: () => { }, onError: () => refetchComments() }
                );
              } else if (contentType === 'story') {
                toggleCommentStory?.();
                await deleteStoryCommentAPI(commentId);
                refetchComments();
              } else if (contentType === 'reel') {
                toggleCommentsReel?.(contentId as string, -1);
                await deleteReelsCommentAPI(commentId);
                refetchComments();
              }
            } catch (e) {
              console.error('❌ Error delete comment:', e);
              showError('Failed to delete comment. Please try again.');
              refetchComments(); // Ensure UI is in sync if API fails
            }
          }}
          setReplyComments={setReplyCommentsState}
          commentSheetRef={sheetRef || undefined}
          onShowCopiedModal={handleShowCopiedModal}
          activeCommentMenu={activeCommentMenu}
          myCommentsBtns={handlers.myCommentsBtns}
          otherCommentsBtns={otherCommentsBtns}
          replyVersion={replyVersion}
          onDismissSheet={handlers.handleSheetDismiss}
          onOpenReportSheet={handleOpenReportSheet}
          onOpenComments={onOpenComments}
          isStory={contentType === 'story'}
          isReels={contentType === 'reel'}
          contentId={contentId}
          onCommentMediaPress={handleCommentMediaPress}
        />
      );
    },
    [
      activeCommentMenu,
      expandedComments,
      handleFetchReplyComments,
      handleLikeCommentsToggle,
      handleOnLongPress,
      handleOnPress,
      handleRedirectToProfileUser,
      handlers,
      handleShowCopiedModal,
      otherCommentsBtns,
      setReplyCommentsState,
      setVisibleRepliesCountFor,
      visibleRepliesCount,
      replyVersion,
      contentType,
      deleteCommentMutation,
      updateState,
      refetchComments,
      commentsRefs.repliesByCommentRef,
      handleCommentMediaPress
    ]
  );

  // Auto-close copied modal
  React.useEffect(() => {
    if (!isSheetOpen || !showCopiedModal) return;
    const timer = setTimeout(() => {
      updateState({ showCopiedModal: false });
    }, 2000);
    return () => clearTimeout(timer);
  }, [showCopiedModal, updateState, isSheetOpen]);

  const Container = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <ActionSheet
      ref={sheetRef}
      height={Platform.OS === 'ios' ? screenHeight * 0.94 : screenHeight}
      isLine
      bg='#131420'
      onSheetClose={onSheetClose}
      onDismiss={onDismiss}
      onSheetOpen={onSheetOpen}
      scrollable={true}
      disableScrollView={true}>
      <Container
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
        enabled={Platform.OS === 'ios'}>
        {/* Section 1: Top Header (Fixed) - zIndex/elevation so close button stays tappable during loading */}
        <View style={{ flexShrink: 0, paddingHorizontal: 20, zIndex: 100, elevation: 100 }}>
          <CommentHeader
            sort={sort === 'relevant' ? 'hybrid' : (sort as CommentsSortBase)}
            isOpenFilterMenu={isOpenFilterMenu}
            onClose={handlers.handleCloseSheet}
            onToggleFilterMenu={handleToggleFilterMenu}
            updateState={updateState}
            contentType={contentType}
          />
        </View>

        {/* Section 2: Middle Scrollable List (Takes all space) - zIndex below header so close stays tappable */}
        <View style={{ flex: 1, flexGrow: 1, marginHorizontal: 16, zIndex: 0, elevation: 0 }}>
          {isLoading ? (
            <CommentSkeleton onPress={handleOnPress} />
          ) : (
            <CommentsList
              comments={memoizedComments}
              isLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage || false}
              expandedComments={expandedComments}
              visibleRepliesCount={visibleRepliesCount}
              activeCommentMenu={activeCommentMenu}
              replyVersion={replyVersion}
              repliesByComment={commentsRefs.repliesByCommentRef.current}
              onLoadMore={loadMoreComments}
              onPress={handleOnPress}
              renderComment={renderComment}
              keyExtractor={keyExtractor}
              extraData={memoizedExtraData}
            />
          )}
        </View>

        {/* Section 3: Bottom Stuck Input (Fixed) */}
        <View style={{
          flexShrink: 0,
          backgroundColor: '#131420'
        }}>
          <CommentsInputSection
            activeReplyUser={activeReplyUser}
            activeEditComment={activeEditComment}
            mediaFileSend={mediaFileSend}
            isEmojiPickerShowing={isEmojiPickerShowing}
            isLoadingUpload={isLoadingUpload}
            allowComments={allowComments}
            isKeyboardVisible={isKeyboardVisible}
            keyboardHeight={keyboardHeight}
            chatInputRef={commentsRefs.chatInputRef}
            onCloseActiveReplyUser={handleCloseActiveReplyUser}
            onCloseEditComment={handlers.handleCloseEditComment}
            onUserSelect={handleUserSelect}
            onPickImages={handlers.handlePickImages}
            onEmojiPicker={handleEmojiPicker}
            onCloseEmojiWindow={handleCloseEmojiWindow}
            onRemoveMediaFile={handleRemoveMediaFile}
            onDeleteEditCommentPhoto={handlers.handleDeleteEditCommentPhoto}
            onCreateComment={handlers.handleCreateComment}
            onCreateReplyComment={handlers.handleCreateReplyComment}
            onEditComment={handlers.handleEditComment}
            onEmojiInsert={commentsRefs.insertEmojiRef}
            getCurrentValue={commentsRefs.inputValueRef}
            setValueCommentState={setValueCommentState}
            emojiOverlayState={emojiOverlayState}
            emojiOverlayKey={commentsRefs.emojiOverlayKeyRef.current}
            onEmojiSelect={handleEmojiSelect}
          />
        </View>
        <CommentsModals
          isVisibleNotice={isVisibleNotice}
          showCopiedModal={showCopiedModal}
          reportRef={reportRef}
          onSetIsVisibleNotice={handleSetIsVisibleNotice}
          onCloseCopiedModal={handleCloseCopiedModal}
          onDeleteComment={handleDeleteComment}
          onSendReport={handleSendReport}
          onCancelReport={handleCloseReportSheet}
        />
      </Container>
      {commentMediaPopupVisible && commentMediaUrl && user && (
        <ViewMediaPopup
          isOpen={commentMediaPopupVisible}
          setIsOpen={closeCommentMediaPopup}
          media={commentMediaUrl}
          user={user as any}
          isPost={false}
          forceShowHeaderIOS
        />
      )}
    </ActionSheet>
  );
}

// Memoize CustomComments component
export default memo(CustomComments, (prevProps, nextProps) => {
  if (!nextProps.isSheetOpen && !prevProps.isSheetOpen) {
    return (
      prevProps.contentId === nextProps.contentId &&
      prevProps.contentType === nextProps.contentType &&
      prevProps.allowComments === nextProps.allowComments &&
      prevProps.sheetRef === nextProps.sheetRef
    );
  }

  return (
    prevProps.contentId === nextProps.contentId &&
    prevProps.contentType === nextProps.contentType &&
    prevProps.isSheetOpen === nextProps.isSheetOpen &&
    prevProps.allowComments === nextProps.allowComments &&
    prevProps.sheetRef === nextProps.sheetRef
  );
});
