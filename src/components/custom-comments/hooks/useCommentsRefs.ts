import { useRef } from 'react';
import type { TextInput } from 'react-native';
import type { ReplyCommentsData, ReplyCommentItemData } from '../types';

export function useCommentsRefs() {
  const repliesByCommentRef = useRef(new Map<number, ReplyCommentItemData[]>());
  const chatInputRef = useRef<TextInput>(null);
  const uploadedImageIdsRef = useRef<number | null>(null);
  const uploadedReplyImageIdsRef = useRef<number | null>(null);
  const flashListRef = useRef<any>(null);
  const optimisticReplyMetaRef = useRef<{ parentId: number; replyId: number } | null>(null);
  const isSubmittingComment = useRef(false);
  const isSubmittingReply = useRef(false);
  const inputValueRef = useRef<() => string>(() => '');
  const insertEmojiRef = useRef<(emojis: string) => void>(() => { });
  const emojiOverlayStateRef = useRef('');
  const emojiOverlayKeyRef = useRef(0);
  const isKeyboardVisibleRef = useRef(false);

  return {
    repliesByCommentRef,
    chatInputRef,
    uploadedImageIdsRef,
    uploadedReplyImageIdsRef,
    flashListRef,
    optimisticReplyMetaRef,
    isSubmittingComment,
    isSubmittingReply,
    inputValueRef,
    insertEmojiRef,
    emojiOverlayStateRef,
    emojiOverlayKeyRef,
    isKeyboardVisibleRef
  };
}

