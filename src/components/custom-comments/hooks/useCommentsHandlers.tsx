import React, { useCallback, useRef, useEffect, useMemo, startTransition } from 'react';
import { Keyboard } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
import useUser from 'store/user';
import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { buildSelectedMediaFile, uploadCommentMediaFile, normalizeCommentMedia } from '../../comments/comment-utils';
import { fetchReplies } from '../services-adapter';
import type { CommentsState, CommentsItemData, ReplyCommentsData, ReplyCommentItemData, ContentType } from '../types';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';


interface UseCommentsHandlersProps {
  state: CommentsState;
  setState: React.Dispatch<React.SetStateAction<CommentsState>>;
  updateState: (patch: Partial<CommentsState>) => void;
  contentType: ContentType;
  contentId: number | string;
  sheetRef: React.RefObject<BottomSheetModal> | null;
  commentsRefs: ReturnType<typeof import('./useCommentsRefs').useCommentsRefs>;
  toggleFeedComents?: (value: number, delta?: number) => void;
  toggleCommentsReel?: (value: string, delta?: number) => void;
  toggleCommentStory?: () => void;
  createCommentMutation: any;
  createReplyMutation: any;
  deleteCommentMutation: any;
  editCommentMutation: any;
  uploadCommentImageMutation: any;
  refetchComments: () => void;
  createCommentAPI: (type: ContentType, data: any) => Promise<any>;
  createReplyAPI: (type: ContentType, data: any) => Promise<any>;
  deleteStoryCommentAPI: (id: number) => Promise<any>;
  deleteReelsCommentAPI: (id: number) => Promise<any>;
  editCommentAPI: (type: ContentType, data: any) => Promise<any>;
  setReplyCommentsState: React.Dispatch<React.SetStateAction<ReplyCommentsData[]>>;
}

export function useCommentsHandlers({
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
}: UseCommentsHandlersProps) {
  const user = useUser(state => state.user);
  const navigation = useNavigation();
  const { showError } = useAppToast();
  const {
    chatInputRef,
    uploadedImageIdsRef,
    uploadedReplyImageIdsRef,
    isSubmittingComment,
    isSubmittingReply,
    optimisticReplyMetaRef
  } = commentsRefs;

  const {
    activeReplyUser,
    activeCommentMenu,
    activeEditComment,
    mediaFileSend,
    isLoadingUpload
  } = state;

  // Refs to prevent handler recreation during typing
  const mediaFileSendRef = useRef(mediaFileSend);
  const isLoadingUploadRef = useRef(isLoadingUpload);
  const activeReplyUserRef = useRef(activeReplyUser);
  const activeEditCommentRef = useRef(activeEditComment);

  // Keep refs in sync with state
  useEffect(() => {
    mediaFileSendRef.current = mediaFileSend;
  }, [mediaFileSend]);

  useEffect(() => {
    isLoadingUploadRef.current = isLoadingUpload;
  }, [isLoadingUpload]);

  useEffect(() => {
    activeReplyUserRef.current = activeReplyUser;
  }, [activeReplyUser]);

  useEffect(() => {
    activeEditCommentRef.current = activeEditComment;
  }, [activeEditComment]);

  const focusReplyInput = useCallback(() => {
    requestAnimationFrame(() => {
      chatInputRef.current?.focus();
    });
  }, [chatInputRef]);

  const handleReply = useCallback((id: number, name: string) => {
    // Ensure sheet is open when replying (especially when returning from CommentActions)
    if (sheetRef?.current) {
      sheetRef.current.present();
    }

    startTransition(() => {
      setState(prev => ({
        ...prev,
        activeReplyUser: { id, name },
        activeEditComment: null,
        activeCommentMenu: null,
        mediaFileSend: null,
        valueComment: '',
        isEmojiPickerShowing: false
      }));
    });
    focusReplyInput();
  }, [focusReplyInput, setState, sheetRef]);

  const handleEdit = useCallback(() => {
    setState(prev => ({
      ...prev,
      activeEditComment: activeCommentMenu,
      activeReplyUser: null,
      activeCommentMenu: null,
      mediaFileSend: null,
      valueComment: ''
    }));
  }, [activeCommentMenu, setState]);

  const handleDeleteEditCommentPhoto = useCallback(() => {
    setState(prev => ({
      ...prev,
      activeEditComment: prev.activeEditComment
        ? { ...prev.activeEditComment, comment_media: null }
        : prev.activeEditComment
    }));
  }, [setState]);

  const handleCloseEditComment = useCallback(() => {
    updateState({
      activeEditComment: null,
      mediaFileSend: null,
      valueComment: ''
    });
  }, [updateState]);

  const handleDeletePress = useCallback(() => {
    updateState({ isVisibleNotice: true });
  }, [updateState]);

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  const handleCloseSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  const myCommentsBtns = useMemo<MenuSheetButtonProps[]>(
    () => [
      //   {
      //     icon: <EditIcon color='#717171' />,
      //     text: 'Edit',
      //     onPress: handleEdit
      //   },
      //   {
      //     icon: <TrashIcon color='#717171' />,
      //     text: 'Delete',
      //     onPress: handleDeletePress
      //   }
    ],
    [handleEdit, handleDeletePress]
  );

  const otherCommentsBtns = useMemo<MenuSheetButtonProps[]>(
    () => [
      // {
      //   icon: <FlagIcon color='#717171' />,
      //   text: 'Report',
      //   onPress: () => { } // Will be set by parent
      // },
      // {
      //   icon: <BlockIcon color='#717171' />,
      //   text: 'Block'
      // }
    ],
    []
  );

  const toggleExpandComment = useCallback((commentId: number) => {
    startTransition(() => {
      setState(prev => {
        const nextExpanded = prev.expandedComments.includes(commentId)
          ? prev.expandedComments.filter(id => id !== commentId)
          : [...prev.expandedComments, commentId];

        return {
          ...prev,
          expandedComments: nextExpanded
        };
      });
    });
  }, [setState]);

  const handleCreateComment = useCallback(async (text: string) => {
    if (isSubmittingComment.current || isLoadingUploadRef.current || !text.trim()) {
      return;
    }

    isSubmittingComment.current = true;
    const commentContent = text.trim();
    const mediaTosend = mediaFileSendRef.current;

    // Validate content ID for reel/story to prevent API failures (id mismatch / undefined)
    if (contentType === 'reel') {
      const id = contentId == null ? '' : String(contentId).trim();
      if (!id || id === 'undefined') {
        isSubmittingComment.current = false;
        showError('Failed to post comment');
        return;
      }
    } else if (contentType === 'story') {
      const num = Number(contentId);
      if (contentId == null || contentId === '' || !Number.isFinite(num) || num <= 0) {
        isSubmittingComment.current = false;
        showError('Failed to post comment');
        return;
      }
    }

    setState(prev => {
      const optimisticId = Date.now();
      const optimisticComment: CommentsItemData & { _optimistic?: boolean } = {
        id: optimisticId,
        comment_id: optimisticId,
        created_at: new Date().toISOString(),
        comment_text: commentContent,
        reply_count: 0,
        user_id: user?.user_id || '',
        likes_count: 0,
        user_photo: Array.isArray(user?.profile_photo)
          ? user?.profile_photo?.[0] ?? null
          : user?.profile_photo ?? null,
        user_name: user?.username || '',
        username: user?.username || '',
        nickname: user?.nickname || '',
        is_liked: false,
        comment_media: mediaTosend?.uri ?? null,
        is_my_comment: true,
        mentions: undefined,
        _optimistic: true
      };

      return {
        ...prev,
        valueComment: '',
        mediaFileSend: null,
        isLoadingUpload: true,
        comments: {
          total_comments: prev.comments.total_comments + 1,
          comments: [optimisticComment, ...prev.comments.comments]
        }
      };
    });

    Keyboard.dismiss();
    chatInputRef.current?.blur();

    // Call toggleFeedComents for posts, reels and stories
    if (contentType === 'post' && toggleFeedComents) {
      toggleFeedComents(contentId as number, 1);
    } else if (contentType === 'reel' && toggleCommentsReel) {
      toggleCommentsReel(contentId as string, 1);
    } else if (contentType === 'story' && toggleCommentStory) {
      toggleCommentStory();
    }

    try {
      if (mediaTosend) {
        // Comments attachments must always be uploaded with resource="comments"
        const uploadedId = await uploadCommentMediaFile(
          mediaTosend,
          uploadCommentImageMutation
        );
        if (uploadedId) {
          uploadedImageIdsRef.current = uploadedId;
        }
      }

      if (contentType === 'post' && createCommentMutation) {
        const baseData: any = {
          post_id: Number(contentId),
          content: commentContent
        };

        if (uploadedImageIdsRef?.current) {
          const id = uploadedImageIdsRef.current;
          // Send all possible fields so backend can accept whichever it expects
          baseData.media_ids = [id];
          baseData.image_ids = [id];
          baseData.image_id = id;
        }

        console.log('📝 Creating Post Comment - Payload:', baseData);
        await createCommentMutation.mutateAsync(baseData);
        // Don't call toggleFeedComents - mutation already updates feed comment count in onMutate
      } else if (contentType === 'reel') {
        const data: { reel_id: string; content: string; image_id?: number } = {
          reel_id: String(contentId),
          content: commentContent
        };
        if (uploadedImageIdsRef?.current) {
          data.image_id = uploadedImageIdsRef.current;
        }
        await createCommentAPI(contentType, data);
        refetchComments();
      } else if (contentType === 'story') {
        const data: { story_id: number; content: string; image_id?: number } = {
          story_id: Number(contentId),
          content: commentContent
        };
        console.log('📝 Creating Story Comment - Payload:', data);
        if (uploadedImageIdsRef?.current) {
          data.image_id = uploadedImageIdsRef.current;
        }
        await createCommentAPI(contentType, data);
        refetchComments();
      }

      uploadedImageIdsRef.current = null;
      Keyboard.dismiss();
      chatInputRef.current?.blur();
    } catch (e) {
      console.error('Error create comment: ' + e);
      setState(prev => {
        const optimisticComment = prev.comments.comments.find(c =>
          c.comment_text === commentContent &&
          c.is_my_comment &&
          c.user_id === user?.user_id &&
          c.created_at > new Date(Date.now() - 5000).toISOString()
        );

        return {
          ...prev,
          mediaFileSend: mediaTosend,
          comments: {
            total_comments: Math.max(prev.comments.total_comments - 1, 0),
            comments: optimisticComment
              ? prev.comments.comments.filter(c => c.id !== optimisticComment.id)
              : prev.comments.comments
          }
        };
      });

      if (contentType === 'post' && toggleFeedComents) {
        toggleFeedComents(contentId as number, -1);
      } else if (contentType === 'reel' && toggleCommentsReel) {
        toggleCommentsReel(contentId as string, -1);
      }

      showError('Failed to post comment. Please try again.');
    } finally {
      updateState({ isLoadingUpload: false });
      isSubmittingComment.current = false;
    }
  }, [
    contentType,
    contentId,
    user,
    toggleFeedComents,
    toggleCommentsReel,
    toggleCommentStory,
    updateState,
    uploadCommentImageMutation,
    createCommentMutation,
    refetchComments,
    createCommentAPI,
    setState,
    chatInputRef,
    isSubmittingComment,
    uploadedImageIdsRef
  ]);

  const handleCreateReplyComment = useCallback(async (text: string) => {
    if (
      isSubmittingReply.current ||
      isLoadingUploadRef.current ||
      !text.trim() ||
      !activeReplyUserRef.current
    ) {
      return;
    }

    isSubmittingReply.current = true;
    const replyContent = text.trim();
    const mediaTosend = mediaFileSendRef.current;
    const replyToUser = activeReplyUserRef.current;

    // Validate content ID for reel/story (same as comment)
    if (contentType === 'reel') {
      const id = contentId == null ? '' : String(contentId).trim();
      if (!id || id === 'undefined') {
        isSubmittingReply.current = false;
        showError('Unable to post reply. Please try again.');
        return;
      }
    } else if (contentType === 'story') {
      const num = Number(contentId);
      if (contentId == null || contentId === '' || !Number.isFinite(num) || num <= 0) {
        isSubmittingReply.current = false;
        showError('Unable to post reply. Please try again.');
        return;
      }
    }

    const userPhoto = Array.isArray(user?.profile_photo)
      ? user?.profile_photo?.[0] ?? null
      : user?.profile_photo ?? null;
    const optimisticReplyId = Date.now();
    const optimisticReply = {
      comment_id: optimisticReplyId,
      user_id: user?.user_id || '',
      user_photo: userPhoto,
      username: user?.username || '',
      nickname: user?.nickname || '',
      reply_text: replyContent,
      mentions: {},
      reply_media: mediaTosend?.uri ?? null,
      created_at: new Date().toISOString(),
      likes_count: 0,
      is_liked: false,
      is_my_comment: true,
      _optimistic: true
    } as any;

    optimisticReplyMetaRef.current = {
      parentId: replyToUser.id,
      replyId: optimisticReplyId
    };

    setState(prev => ({
      ...prev,
      activeReplyUser: null,
      mediaFileSend: null,
      isLoadingUpload: true
    }));

    Keyboard.dismiss();
    chatInputRef.current?.blur();

    setReplyCommentsState(prevComments => {
      const commentIndex = prevComments.findIndex(c => c.comment_id === replyToUser.id);

      if (commentIndex !== -1) {
        const updated = [...prevComments];
        const targetComment = updated[commentIndex];
        if (!targetComment) return prevComments;

        const existingReplies = targetComment.replies ?? [];
        updated[commentIndex] = {
          ...targetComment,
          replies: [optimisticReply, ...existingReplies]
        };
        return updated;
      }

      return [
        ...prevComments,
        {
          comment_id: replyToUser.id,
          currentPage: 1,
          replies: [optimisticReply]
        }
      ];
    });

    setState(prev => {
      const existingVisible = prev.visibleRepliesCount[replyToUser.id] ?? REPLY_COMMENTS_LIMIT;
      return {
        ...prev,
        comments: {
          ...prev.comments,
          comments: prev.comments.comments.map(comment =>
            comment.id === replyToUser.id
              ? { ...comment, reply_count: comment.reply_count + 1 }
              : comment
          )
        },
        visibleRepliesCount: {
          ...prev.visibleRepliesCount,
          [replyToUser.id]: existingVisible + 1
        },
        replyVersion: prev.replyVersion + 1
      };
    });

    // Call toggleFeedComents for posts, reels and stories
    if (contentType === 'post' && toggleFeedComents) {
      toggleFeedComents(contentId as number, 1);
    } else if (contentType === 'reel' && toggleCommentsReel) {
      toggleCommentsReel(contentId as string);
    } else if (contentType === 'story' && toggleCommentStory) {
      toggleCommentStory();
    }

    try {
      if (mediaTosend) {
        // Replies also use the comments upload resource
        const uploadedId = await uploadCommentMediaFile(
          mediaTosend,
          uploadCommentImageMutation
        );
        if (uploadedId) {
          uploadedReplyImageIdsRef.current = uploadedId;
        }
      }

      if (contentType === 'post' && createReplyMutation) {
        const baseData: any = {
          post_id: Number(contentId),
          content: replyContent,
          comment_id: replyToUser.id
        };

        if (uploadedReplyImageIdsRef?.current) {
          const id = uploadedReplyImageIdsRef.current;
          baseData.media_ids = [id];
          baseData.image_ids = [id];
          baseData.image_id = id;
        }

        await (createReplyMutation as any).mutateAsync(baseData);
        // Refetch replies for this comment so reply_media from server (e.g. [{ id, url }]) is shown
        try {
          const raw: any = await fetchReplies('post', replyToUser.id, 1);
          const list: any[] = Array.isArray(raw) ? raw : (raw?.data ?? raw?.replies ?? []);
          const mapped = (list || []).map((r: any) => ({
            comment_id: r.comment_id ?? r.id,
            user_id: r.user_id,
            user_photo: r.user_photo ?? null,
            username: r.username ?? r.user_name,
            nickname: r.nickname,
            reply_text: r.reply_text ?? null,
            mentions: r.mentions ?? {},
            reply_media: normalizeCommentMedia(r.reply_media),
            created_at: r.created_at,
            likes_count: r.likes_count ?? 0,
            is_liked: r.is_liked ?? false,
            is_my_comment: r.is_my_comment ?? false
          } as ReplyCommentItemData));
          if (mapped.length > 0) {
          setReplyCommentsState(prev => {
            const idx = prev.findIndex(c => c.comment_id === replyToUser.id);
            if (idx === -1) return [...prev, { comment_id: replyToUser.id, currentPage: 1, replies: mapped }];
            const next = [...prev];
            next[idx] = { ...next[idx], replies: mapped, currentPage: 1 };
            return next;
          });
          setState((prev: any) => ({ ...prev, replyVersion: prev.replyVersion + 1 }));
          }
        } catch (_) {
          // keep optimistic reply if refetch fails
        }
      } else if (contentType === 'reel' && createReplyMutation) {
        const replyData: { reel_id: string;
                           comment_id: number; 
                           content?: string;
                           image_id?: number } = {
          reel_id: String(contentId),
          comment_id: replyToUser.id,
          content: replyContent || undefined
        };
        if (uploadedReplyImageIdsRef?.current) {
          replyData.image_id = uploadedReplyImageIdsRef.current;
        }
        await (createReplyMutation as any).mutateAsync(replyData);
        refetchComments();
      } else if (contentType === 'story') {
        const data: { story_id: number; comment_id: number; content: string; image_id?: number } = {
          story_id: Number(contentId),
          content: replyContent,
          comment_id: replyToUser.id
        };
        console.log('📝 Creating Story Reply - Payload:', data);
        if (uploadedReplyImageIdsRef?.current) {
          data.image_id = uploadedReplyImageIdsRef.current;
        }
        await createReplyAPI(contentType, data);
        refetchComments();
      }

      uploadedReplyImageIdsRef.current = null;
      optimisticReplyMetaRef.current = null;
      Keyboard.dismiss();
      chatInputRef.current?.blur();
    } catch (e) {
      console.error('Error create reply comment: ' + e);
      updateState({
        activeReplyUser: replyToUser,
        mediaFileSend: mediaTosend
      });

      setReplyCommentsState(prevComments => {
        const commentIndex = prevComments.findIndex(c => c.comment_id === replyToUser.id);
        if (commentIndex === -1) return prevComments;

        const updated = [...prevComments];
        const targetComment = updated[commentIndex];
        if (!targetComment) return prevComments;

        updated[commentIndex] = {
          ...targetComment,
          replies: (targetComment.replies ?? []).filter(r => r.comment_id !== optimisticReplyId)
        };
        return updated;
      });

      setState(prev => {
        const existingVisible = prev.visibleRepliesCount[replyToUser.id];
        const shouldDecreaseVisible =
          typeof existingVisible === 'number' && existingVisible > REPLY_COMMENTS_LIMIT;

        return {
          ...prev,
          comments: {
            ...prev.comments,
            comments: prev.comments.comments.map(comment =>
              comment.id === replyToUser.id
                ? { ...comment, reply_count: Math.max(comment.reply_count - 1, 0) }
                : comment
            )
          },
          visibleRepliesCount: shouldDecreaseVisible
            ? { ...prev.visibleRepliesCount, [replyToUser.id]: existingVisible - 1 }
            : prev.visibleRepliesCount,
          replyVersion: prev.replyVersion + 1
        };
      });

      optimisticReplyMetaRef.current = null;

      if (contentType === 'post' && toggleFeedComents) {
        toggleFeedComents(contentId as number, -1);
      } else if (contentType === 'reel' && toggleCommentsReel) {
        toggleCommentsReel(contentId as string, -1);
      }

      showError('Failed to post reply. Please try again.');
    } finally {
      updateState({ isLoadingUpload: false });
      isSubmittingReply.current = false;
    }
  }, [
    contentType,
    contentId,
    toggleFeedComents,
    toggleCommentsReel,
    toggleCommentStory,
    updateState,
    uploadCommentImageMutation,
    createReplyMutation,
    setReplyCommentsState,
    user,
    refetchComments,
    createReplyAPI,
    setState,
    chatInputRef,
    isSubmittingReply,
    uploadedReplyImageIdsRef,
    optimisticReplyMetaRef
  ]);

  const handlePickImages = useCallback(() => {
    // For comments picker:
    // - Posts: allow selecting multiple assets (we'll currently use the first one)
    // - Reels/Stories: restrict to a single attachment
    const isPostContent = contentType === 'post';

    launchImageLibrary(
      {
        mediaType: 'mixed',
        selectionLimit: isPostContent ? 4 : 1 // 0 = unlimited on iOS/Android
      },
      response => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
          return;
        }

        const asset = response.assets?.[0];
        const selectedFile = buildSelectedMediaFile(asset);

        if (!selectedFile) return;

        updateState({ mediaFileSend: selectedFile });

        if (activeEditCommentRef.current?.comment_media) {
          handleDeleteEditCommentPhoto();
        }
      }
    );
  }, [updateState, handleDeleteEditCommentPhoto]);

  const handleEditComment = useCallback(async (text: string) => {
    updateState({ isLoadingUpload: true });
    try {
      const currentEditComment = activeEditCommentRef.current;
      const currentMediaFile = mediaFileSendRef.current;

      if (currentEditComment) {
        if (currentMediaFile && !currentEditComment?.comment_media) {
          const uploadedId = await uploadCommentMediaFile(currentMediaFile, uploadCommentImageMutation);
          if (uploadedId) {
            uploadedImageIdsRef.current = uploadedId;
          }
        }

        if (contentType === 'post' && editCommentMutation) {
          const data: { comment_id: number; content: string; image_id: number | null } = {
            comment_id: currentEditComment?.comment_id,
            content: text,
            image_id: uploadedImageIdsRef.current ?? null
          };
          await editCommentMutation.mutateAsync(data);
        } else if (contentType === 'story') {
          const data: { comment_id: number; content: string; image_id: number | null } = {
            comment_id: currentEditComment?.comment_id,
            content: text,
            image_id: uploadedImageIdsRef.current ?? null
          };
          await editCommentAPI(contentType, data);
          refetchComments();
        }

        updateState({
          activeEditComment: null,
          mediaFileSend: null
        });
        uploadedImageIdsRef.current = null;
        Keyboard.dismiss();
        chatInputRef.current?.blur();
      }
    } catch (e) {
      console.error('Error edit comment: ' + e);
    } finally {
      updateState({ isLoadingUpload: false });
    }
  }, [
    updateState,
    uploadCommentImageMutation,
    editCommentMutation,
    contentType,
    refetchComments,
    editCommentAPI,
    chatInputRef,
    uploadedImageIdsRef,
    activeEditCommentRef,
    mediaFileSendRef
  ]);

  return {
    handleReply,
    handleEdit,
    handleDeleteEditCommentPhoto,
    handleCloseEditComment,
    handleDeletePress,
    handleSheetDismiss,
    handleCloseSheet,
    myCommentsBtns,
    otherCommentsBtns,
    toggleExpandComment,
    handleCreateComment,
    handleCreateReplyComment,
    handlePickImages,
    handleEditComment,
    focusReplyInput
  };
}

