import { useCallback, useRef, useEffect, useMemo } from 'react';
import { Keyboard } from 'react-native';
import type { ContentType } from '../types';
import {
  createCommentAPI,
  createReplyAPI
} from '../services-adapter';

interface UseCommentsEmojiHandlersProps {
  contentType: ContentType;
  contentId: number | string;
  activeReplyUser: { id: number; name: string } | null;
  activeReplyUserRef: React.MutableRefObject<{ id: number; name: string } | null>;
  updateState: (patch: any) => void;
  createCommentMutation: any;
  createReplyMutation: any;
  refetchComments: () => void;
  chatInputRef: React.RefObject<any>;
  insertEmojiRef: React.MutableRefObject<(emojis: string) => void>;
  emojiOverlayStateRef: React.MutableRefObject<string>;
  isEmojiPickerShowing: boolean;
  inputValueRef: React.MutableRefObject<() => string>;
  emojiOverlayKeyRef: React.MutableRefObject<number>;
}

export function useCommentsEmojiHandlers({
  contentType,
  contentId,
  activeReplyUser,
  activeReplyUserRef,
  updateState,
  createCommentMutation,
  createReplyMutation,
  refetchComments,
  chatInputRef,
  insertEmojiRef,
  emojiOverlayStateRef,
  isEmojiPickerShowing,
  inputValueRef,
  emojiOverlayKeyRef
}: UseCommentsEmojiHandlersProps) {
  const isEmojiPickerShowingRef = useRef(false);
  useEffect(() => {
    isEmojiPickerShowingRef.current = isEmojiPickerShowing;
  }, [isEmojiPickerShowing]);

  const handleEmojiPicker = useCallback(() => {
    const willShow = !isEmojiPickerShowingRef.current;
    updateState({
      isEmojiPickerShowing: willShow
    });

    if (!willShow) {
      chatInputRef?.current?.focus();
    } else {
      Keyboard.dismiss();
    }
  }, [updateState, chatInputRef]);

  const handleCloseEmojiWindow = useCallback(() => {
    updateState({ isEmojiPickerShowing: false });
  }, [updateState]);

  const handleSendSticker = useCallback(
    async (url: string) => {
      updateState({ isLoadingUpload: true });
      try {
        if (contentType === 'post' && createCommentMutation) {
          const data: { post_id: number; content: string } = {
            post_id: contentId as number,
            content: `stck/${url}`
          };
          await createCommentMutation.mutateAsync(data);
        } else if (contentType === 'reel') {
          const data: { reel_id: number; content: string } = {
            reel_id: contentId as any,
            content: `stck/${url}`
          };
          await createCommentAPI(contentType, data);
          refetchComments();
        } else if (contentType === 'story') {
          const data: { story_id: number; content: string } = {
            story_id: contentId as number,
            content: `stck/${url}`
          };
          await createCommentAPI(contentType, data);
          refetchComments();
        }
        updateState({ isEmojiPickerShowing: false });
      } catch (e) {
        console.error('Error send sticker: ' + e);
      } finally {
        updateState({ isLoadingUpload: false });
      }
    },
    [contentType, contentId, updateState, createCommentMutation, refetchComments]
  );

  const handleSendReplySticker = useCallback(
    async (url: string) => {
      updateState({ isLoadingUpload: true });

      try {
        if (activeReplyUser) {
          if (contentType === 'post' && createReplyMutation) {
            const data: { post_id: number; comment_id: number; content: string } = {
              post_id: contentId as number,
              content: `stck/${url}`,
              comment_id: activeReplyUser.id
            };
            await (createReplyMutation as any).mutateAsync(data);
          } else if (contentType === 'reel' && createReplyMutation) {
            const replyData: { reel_id: string; comment_id: number; content?: string } = {
              reel_id: contentId as string,
              comment_id: activeReplyUser.id,
              content: `stck/${url}`
            };
            await (createReplyMutation as any).mutateAsync(replyData);
            refetchComments();
          } else if (contentType === 'story') {
            const data: { story_id: number; comment_id: number; content: string } = {
              story_id: contentId as number,
              content: `stck/${url}`,
              comment_id: activeReplyUser.id
            };
            await createReplyAPI(contentType, data);
            refetchComments();
          }

          updateState({
            activeReplyUser: null,
            isEmojiPickerShowing: false
          });
        }
      } catch (e) {
        console.error('Error send reply sticker: ' + e);
      } finally {
        updateState({ isLoadingUpload: false });
      }
    },
    [contentType, contentId, updateState, createReplyMutation, refetchComments, activeReplyUser]
  );

  const handleEmojiSelect = useCallback(
    (emojis: string) => {
      console.log('emojis: ' + JSON.stringify(emojis, null, 2));

      if (emojis.startsWith('https://')) {
        activeReplyUserRef.current ? handleSendReplySticker(emojis) : handleSendSticker(emojis);
      } else {
        if (insertEmojiRef.current) {
          insertEmojiRef.current(emojis);
          emojiOverlayStateRef.current = emojiOverlayStateRef.current + emojis;
        }
      }
    },
    [handleSendReplySticker, handleSendSticker, insertEmojiRef, emojiOverlayStateRef, activeReplyUserRef]
  );

  const setValueCommentState = useCallback((updater: any) => {
    if (insertEmojiRef.current && inputValueRef.current) {
      const currentValue =
        typeof inputValueRef.current === 'function' ? inputValueRef.current() : '';
      const emojis =
        typeof updater === 'function' ? (updater as (prevValue: string) => string)(currentValue) : updater;
      insertEmojiRef.current(emojis);
      if (emojiOverlayStateRef.current !== undefined) {
        emojiOverlayStateRef.current = emojis;
      }
    }
  }, [insertEmojiRef, inputValueRef, emojiOverlayStateRef]);

  const emojiOverlayState = useMemo(() => {
    if (isEmojiPickerShowing) {
      if (inputValueRef.current) {
        const currentValue =
          typeof inputValueRef.current === 'function'
            ? inputValueRef.current()
            : emojiOverlayStateRef.current;
        emojiOverlayStateRef.current = currentValue;
        emojiOverlayKeyRef.current += 1;
        return currentValue;
      }
    }
    return emojiOverlayStateRef.current;
  }, [isEmojiPickerShowing, inputValueRef, emojiOverlayStateRef, emojiOverlayKeyRef]);

  return {
    handleEmojiPicker,
    handleCloseEmojiWindow,
    handleEmojiSelect,
    setValueCommentState,
    emojiOverlayState
  };
}

