import React, { memo, useRef, useCallback, useMemo } from 'react';
import { Keyboard, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CommentInput from 'components/comments/comment-input';
import CommentBanners from 'components/comments/comment-banners';
import EmojiOverlay from 'components/chat/emoji-overlay';
import type { CommentsItemData, CommentMediaSendData } from '../types';
import type { Animated } from 'react-native';
import type { TextInput } from 'react-native';

interface CommentsInputSectionProps {
  activeReplyUser: { id: number; name: string } | null;
  activeEditComment: CommentsItemData | null;
  mediaFileSend: CommentMediaSendData | null;
  isEmojiPickerShowing: boolean;
  isLoadingUpload: boolean;
  allowComments: boolean;
  keyboardHeight: Animated.Value;
  isKeyboardVisible: boolean;
  chatInputRef: React.RefObject<TextInput | null>;
  onCloseActiveReplyUser: () => void;
  onCloseEditComment: () => void;
  onUserSelect: (user: string) => void;
  onPickImages: () => void;
  onEmojiPicker: () => void;
  onCloseEmojiWindow: () => void;
  onRemoveMediaFile: () => void;
  onDeleteEditCommentPhoto: () => void;
  onCreateComment: (text: string) => Promise<void>;
  onCreateReplyComment: (text: string) => Promise<void>;
  onEditComment: (text: string) => Promise<void>;
  onEmojiInsert: React.MutableRefObject<(emojis: string) => void>;
  getCurrentValue: React.MutableRefObject<() => string>;
  setValueCommentState: (updater: any) => void;
  emojiOverlayState: string;
  emojiOverlayKey: number;
  onEmojiSelect: (emojis: string) => void;
}

const CommentsInputSection = memo<CommentsInputSectionProps>(({
  activeReplyUser,
  activeEditComment,
  mediaFileSend,
  isEmojiPickerShowing,
  isLoadingUpload,
  allowComments,
  keyboardHeight,
  isKeyboardVisible,
  chatInputRef,
  onCloseActiveReplyUser,
  onCloseEditComment,
  onUserSelect,
  onPickImages,
  onEmojiPicker,
  onCloseEmojiWindow,
  onRemoveMediaFile,
  onDeleteEditCommentPhoto,
  onCreateComment,
  onCreateReplyComment,
  onEditComment,
  onEmojiInsert,
  getCurrentValue,
  setValueCommentState,
  emojiOverlayState,
  emojiOverlayKey,
  onEmojiSelect
}) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={{
      backgroundColor: '#131420',
      paddingTop: 8,
      paddingBottom: isKeyboardVisible ? 0 : Math.min(Math.max(insets.bottom, 8), 12),
      zIndex: 10,
      flexShrink: 0
    }}>
      <CommentBanners
        activeReplyUser={activeReplyUser}
        activeEditComment={activeEditComment}
        onCloseActiveReplyUser={onCloseActiveReplyUser}
        onCloseEditComment={onCloseEditComment}
      />
      <CommentInput
        initialValue={activeEditComment?.comment_text || ''}
        mediaFileSend={mediaFileSend}
        activeEditComment={activeEditComment}
        activeReplyUser={activeReplyUser}
        isEmojiPickerShowing={isEmojiPickerShowing}
        isLoadingUpload={isLoadingUpload}
        allowComments={allowComments}
        keyboardHeight={keyboardHeight}
        isKeyboardVisible={isKeyboardVisible}
        chatInputRef={chatInputRef}
        onUserSelect={onUserSelect}
        onPickImages={onPickImages}
        onEmojiPicker={onEmojiPicker}
        onCloseEmojiWindow={onCloseEmojiWindow}
        onRemoveMediaFile={onRemoveMediaFile}
        onDeleteEditCommentPhoto={onDeleteEditCommentPhoto}
        onCreateComment={onCreateComment}
        onCreateReplyComment={onCreateReplyComment}
        onEditComment={onEditComment}
        onEmojiInsert={onEmojiInsert as any}
        getCurrentValue={getCurrentValue as any}
      />
      {isEmojiPickerShowing && (
        <EmojiOverlay
          key={`emoji-${emojiOverlayKey}`}
          state={emojiOverlayState}
          setState={setValueCommentState}
          visible={isEmojiPickerShowing}
          onClose={onCloseEmojiWindow}
          onSelect={onEmojiSelect}
          isComments
          isInline={true}
        />
      )}
    </View>
  );
});

CommentsInputSection.displayName = 'CommentsInputSection';

export default CommentsInputSection;

