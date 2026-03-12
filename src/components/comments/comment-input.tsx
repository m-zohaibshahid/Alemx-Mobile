import React, { useCallback, useMemo, memo, useState, useEffect, useRef, useLayoutEffect } from 'react';
import { View, TextInput, TouchableOpacity, Animated, ActivityIndicator, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import Caption from 'components/typography/caption';
import DropdownTagUsers from 'components/dropdown-tag-users';
import type { CommentMediaSendData, CommentsItemData } from './comment-types';
import { IS_IOS } from 'lib/constants/platform';
import TelegramIcon from 'assets/svgs/plain-reels.svg';
import ClipIcon from 'assets/svgs/clip.svg';
import SmileIcon from 'assets/svgs/smile.svg';
import { createThumbnail } from 'react-native-create-thumbnail';
import CloseIcon from 'assets/svgs/lightClosePlus.svg';
import PlayIcon from 'assets/svgs/play.svg';
import DocumentIcon from 'assets/svgs/document.svg';
import AttachIcon from 'assets/svgs/attachment.svg';

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

interface CommentInputProps {
  initialValue?: string;
  mediaFileSend: CommentMediaSendData | null;
  activeEditComment: CommentsItemData | null;
  activeReplyUser: { id: number; name: string } | null;
  isEmojiPickerShowing: boolean;
  isLoadingUpload: boolean;
  allowComments: boolean;
  keyboardHeight: Animated.Value;
  isKeyboardVisible: boolean;
  chatInputRef: React.RefObject<TextInput | null>;
  onUserSelect: (user: string) => void;
  onPickImages: () => void;
  onEmojiPicker: () => void;
  onCloseEmojiWindow: () => void;
  onRemoveMediaFile: () => void;
  onDeleteEditCommentPhoto: () => void;
  onCreateComment: (text: string) => void;
  onCreateReplyComment: (text: string) => void;
  onEditComment: (text: string) => void;
  onEmojiInsert?: React.MutableRefObject<(emojis: string) => void>;
  getCurrentValue?: React.MutableRefObject<() => string>;
}

// Static styles - moved outside component
const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)'
  },
  inputContainer: {
    minHeight: 52,
    maxHeight: 120
  },
  textInput: {
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 0,
    margin: 0,
    minHeight: 20,
  },
  clipIconContainer: {
    alignSelf: 'flex-end',
    marginBottom: 16
  },
  emojiIconContainer: {
    alignSelf: 'flex-end',
    marginBottom: 16
  },
  sendButton: {
    alignSelf: 'flex-end',
    marginBottom: 8
  },
  disabledButton: {
    opacity: 0.6,
    transform: [{ scale: 0.95 }]
  }
});

// Constants for better maintainability
const ANIMATION_CONFIG = {
  inputRange: [0, 400],
  extrapolate: 'clamp' as const
};

const CommentInput = memo(({
  initialValue = '',
  mediaFileSend,
  activeEditComment,
  activeReplyUser,
  isEmojiPickerShowing,
  isLoadingUpload,
  allowComments,
  keyboardHeight,
  isKeyboardVisible,
  chatInputRef,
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
  getCurrentValue
}: CommentInputProps) => {
  const insets = useSafeAreaInsets();

  // State and refs
  const [valueComment, setValueComment] = useState(initialValue);
  const selectedUserRef = useRef<string | null>(null);
  const valueCommentRef = useRef(valueComment);
  const prevEditCommentIdRef = useRef<number | undefined>(undefined);
  const prevReplyUserIdRef = useRef<number | undefined>(undefined);
  const insetsBottomRef = useRef(insets.bottom);
  const [thumbnailUri, setThumbnailUri] = useState<string | null>(null);

  useEffect(() => {
    if (mediaFileSend && mediaFileSend.type?.startsWith('video/')) {
      createThumbnail({
        url: mediaFileSend.uri,
        timeStamp: 1000,
      })
        .then(response => setThumbnailUri(response.path))
        .catch(err => console.log('Thumbnail Error: ', err));
    } else {
      setThumbnailUri(null);
    }
  }, [mediaFileSend]);

  // Update refs when values change
  useEffect(() => {
    valueCommentRef.current = valueComment;
  }, [valueComment]);

  useEffect(() => {
    insetsBottomRef.current = insets.bottom;
  }, [insets.bottom]);

  // Cleanup refs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      // Clear refs to prevent potential memory leaks
      if (onEmojiInsert && (onEmojiInsert as any).current) {
        (onEmojiInsert as any).current = null;
      }
      if (getCurrentValue && (getCurrentValue as any).current) {
        (getCurrentValue as any).current = null;
      }
    };
  }, []);

  // Expose current value to parent via ref
  useEffect(() => {
    if (getCurrentValue) {
      (getCurrentValue as any).current = () => valueCommentRef.current;

      // Cleanup function
      return () => {
        if ((getCurrentValue as any).current) {
          (getCurrentValue as any).current = null;
        }
      };
    }
  }, [getCurrentValue]);

  // Handle emoji insertion with cleanup
  useEffect(() => {
    if (onEmojiInsert) {
      const insertEmoji = (emojis: string) => {
        setValueComment(prev => {
          const newValue = prev + emojis;
          valueCommentRef.current = newValue;
          return newValue;
        });
      };

      (onEmojiInsert as any).current = insertEmoji;

      // Cleanup function
      return () => {
        if ((onEmojiInsert as any).current === insertEmoji) {
          (onEmojiInsert as any).current = null;
        }
      };
    }
  }, [onEmojiInsert]);

  // Sync with external values - optimized to prevent unnecessary updates
  useEffect(() => {
    const editCommentChanged = prevEditCommentIdRef.current !== activeEditComment?.comment_id;
    const replyUserChanged = prevReplyUserIdRef.current !== activeReplyUser?.id;

    if (editCommentChanged && activeEditComment?.comment_text) {
      setValueComment(activeEditComment.comment_text);
      prevEditCommentIdRef.current = activeEditComment.comment_id;
    } else if (replyUserChanged && !activeReplyUser && !activeEditComment) {
      setValueComment('');
      prevReplyUserIdRef.current = undefined;
    } else {
      // Update refs without state update if not needed
      prevEditCommentIdRef.current = activeEditComment?.comment_id;
      prevReplyUserIdRef.current = activeReplyUser?.id;
    }

    // ✅ Automatically focus when entering reply mode or edit mode
    if ((replyUserChanged && activeReplyUser) || (editCommentChanged && activeEditComment)) {
      setTimeout(() => {
        chatInputRef.current?.focus();
      }, 150);
    }
  }, [activeEditComment, activeReplyUser, chatInputRef]);

  // Memoized handlers
  const handleSendPress = useCallback(() => {
    const text = valueComment.trim();
    if (!text && !mediaFileSend) return;

    // Clear input immediately for better UX
    setValueComment('');
    valueCommentRef.current = '';
    chatInputRef.current?.clear();

    if (activeEditComment) {
      onEditComment(text);
    } else if (activeReplyUser) {
      onCreateReplyComment(text);
    } else {
      onCreateComment(text);
    }
  }, [valueComment, mediaFileSend, activeEditComment, activeReplyUser, onEditComment, onCreateReplyComment, onCreateComment, chatInputRef]);

  const handleTextChange = useCallback((text: string) => {
    setValueComment(text);

    // Update selectedUser if needed for @ mentions
    if (selectedUserRef.current && !text.includes(`@${selectedUserRef.current}`)) {
      selectedUserRef.current = null;
    }
  }, []);

  const handleUserSelectInternal = useCallback((user: string) => {
    selectedUserRef.current = user;
    setValueComment(prev => prev.replace(/@\w*$/, `@${user} `));
    onUserSelect(user);
  }, [onUserSelect]);

  // Memoized values
  const mediaFileBottomPosition = useMemo(() => {
    return activeEditComment ? 'bottom-[45px]' : activeReplyUser ? 'bottom-11' : 'bottom-1';
  }, [activeEditComment, activeReplyUser]);

  const inputMarginBottom = useMemo(() => {
    return isKeyboardVisible ? 'mb-[30px]' : 'mb-[5px]';
  }, [isKeyboardVisible]);

  const animatedPaddingBottom = useMemo(() => {
    return keyboardHeight.interpolate({
      ...ANIMATION_CONFIG,
      outputRange: [
        // Reduce base bottom padding so input sits closer to screen edge
        Math.max(insetsBottomRef.current, IS_IOS ? 12 : 8),
        Math.max(insetsBottomRef.current, IS_IOS ? 32 : 8) + (IS_IOS ? 42 : 6)
      ]
    });
  }, [keyboardHeight]);

  const shouldShowSendButton = useMemo(() => {
    return !!(valueComment.trim() || mediaFileSend);
  }, [valueComment, mediaFileSend]);

  // Enable send button **only when text is entered**, regardless of attachments.
  const isSendButtonDisabled = useMemo(() => {
    return isLoadingUpload || !valueComment.trim();
  }, [isLoadingUpload, valueComment]);

  const sendButtonClassName = useMemo(() => {
    return valueComment.trim() && !isLoadingUpload
      ? 'bg-red-9'
      : 'bg-gray-600';
  }, [valueComment, isLoadingUpload]);

  const emojiIconColor = useMemo(() => {
    return isEmojiPickerShowing ? '#5B9FED' : 'rgba(156, 163, 175, 1)';
  }, [isEmojiPickerShowing]);

  const fileTypeExtension = useMemo(() => {
    return mediaFileSend?.type?.split('/')?.[1] || '';
  }, [mediaFileSend?.type]);

  // Render media file preview
  const renderMediaFilePreview = useMemo(() => {
    if (!mediaFileSend) return null;
    const isVideo = mediaFileSend.type?.startsWith('video/');

    return (
      <View
        className={`bg-[#1C1C24] rounded-2xl border border-white/10 p-3 shadow-2xl mb-3 flex-row items-center mx-4`}>
        {/* Thumbnail Section */}
        <View className="relative">
          <FastImage
            className="w-14 h-14 rounded-xl bg-black/40"
            source={{
              uri: isVideo ? thumbnailUri || mediaFileSend.uri : mediaFileSend.uri,
              priority: FastImage.priority.high
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
          {isVideo && (
            <View className="absolute inset-0 items-center justify-center bg-black/20 rounded-xl">
              <View className="bg-black/30 p-1 rounded-full">
                <PlayIcon width={12} height={12} color="white" />
              </View>
            </View>
          )}
        </View>

        {/* Info Section */}
        <View className="ml-4 flex-1">
          <View className="flex-row items-center">
            <View className="bg-[#2B2C34] p-1.5 rounded-lg mr-2">
              <DocumentIcon width={14} height={14} color="#94A3B8" />
            </View>
            <TextPrimary numberOfLines={1} className="text-[14px] font-semibold text-white flex-1">
              {mediaFileSend.fileName}
            </TextPrimary>
          </View>
          <View className="flex-row items-center mt-1">
            <Caption className="uppercase text-[11px] font-bold tracking-wider text-gray-400">
              {fileTypeExtension || (isVideo ? 'VIDEO' : 'IMAGE')}
            </Caption>
            <View className="w-1 h-1 rounded-full bg-gray-600 mx-2" />
            <Caption className="text-[11px] text-gray-400">
              {formatFileSize(mediaFileSend.fileSize)}
            </Caption>
          </View>
        </View>

        {/* Remove Button */}
        <TouchableOpacity
          onPress={onRemoveMediaFile}
          className="ml-2 bg-[#2B2C34] rounded-full p-2 border border-white/5"
          activeOpacity={0.7}>
          <CloseIcon width={12} height={12} color="#EF4444" />
        </TouchableOpacity>
      </View>
    );
  }, [mediaFileSend, fileTypeExtension, onRemoveMediaFile, thumbnailUri]);

  // Render edit comment media preview
  const renderEditCommentMedia = useMemo(() => {
    if (!activeEditComment?.comment_media) return null;

    return (
      <View className="absolute right-0 flex-row items-center bg-[#252631] rounded-xl border border-white/10 p-2 shadow-lg bottom-[45px]">
        <View className="relative">
          <FastImage
            className="w-14 h-14 rounded-lg bg-black/20"
            source={{
              uri: activeEditComment.comment_media,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
          <TouchableOpacity
            onPress={onDeleteEditCommentPhoto}
            className="absolute -top-2 -right-2 bg-[#FF3B30] rounded-full p-1 border border-[#1C1C24]"
            activeOpacity={0.8}>
            <CloseIcon width={10} height={10} color="white" />
          </TouchableOpacity>
        </View>
        <View className="ml-3 mr-2">
          <TextPrimary className="text-[13px] font-medium text-white">
            Editing Media
          </TextPrimary>
        </View>
      </View>
    );
  }, [activeEditComment?.comment_media, onDeleteEditCommentPhoto]);

  return (
    <>
      <View className='relative mx-4'>
        <DropdownTagUsers
          st='bottom-1 left-0 z-10'
          valueSearch={valueComment}
          onSelectUser={handleUserSelectInternal}
        />
        {renderMediaFilePreview}
        {renderEditCommentMedia}
      </View>

      {/* Horizontal Divider Line */}
      <View className='mx-4 mb-3'>
        <View style={styles.divider} />
      </View>

      {/* Message Input Field */}
      <Animated.View
        style={[
          !allowComments && { pointerEvents: 'none' },
          {
            flexShrink: 0,
            paddingBottom: animatedPaddingBottom
          }
        ]}
        className={`mx-4 relative flex-row items-end ${inputMarginBottom}`}
        collapsable={false}
        removeClippedSubviews={false}>

        {/* Clip Icon */}
        <TouchableOpacity
          onPress={onPickImages}
          className='mr-3'
          activeOpacity={0.7}
          style={styles.clipIconContainer}>
          <ClipIcon color='rgba(156, 163, 175, 1)' width={20} height={20} />
        </TouchableOpacity>

        {/* Main Input Container */}
        <View className='flex-1 relative flex-row items-center bg-[#1F2028] rounded-xl pl-4 pr-3' style={styles.inputContainer}>
          <TextInput
            ref={chatInputRef}
            value={valueComment}
            onChangeText={handleTextChange}
            placeholder='Write a comment...'
            className='font-inter text-[15px] font-normal text-lm-primary flex-1'
            placeholderTextColor='rgba(156, 163, 175, 1)'
            onFocus={onCloseEmojiWindow}
            multiline={true}
            textAlignVertical="top"
            style={styles.textInput}
            blurOnSubmit={false}
          />

          {/* Emoji Icon */}
          <TouchableOpacity
            onPress={onEmojiPicker}
            className='ml-2'
            activeOpacity={0.7}
            style={styles.emojiIconContainer}>
            <SmileIcon
              color={emojiIconColor}
              width={20}
              height={20}
            />
          </TouchableOpacity>
        </View>

        {/* Send Button */}
        {shouldShowSendButton && (
          <TouchableOpacity
            disabled={isSendButtonDisabled}
            className={`ml-[8px] mt-4 p-[9px] rounded-full ${sendButtonClassName}`}
            style={[
              styles.sendButton,
              isSendButtonDisabled && styles.disabledButton
            ]}
            onPress={handleSendPress}
            activeOpacity={0.7}>
            {isLoadingUpload ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <TelegramIcon color="white" />
            )}
          </TouchableOpacity>
        )}
      </Animated.View>
    </>
  );
}, (prevProps, nextProps) => {
  // Optimized comparison function
  return (
    prevProps.initialValue === nextProps.initialValue &&
    prevProps.mediaFileSend === nextProps.mediaFileSend &&
    prevProps.activeEditComment?.comment_id === nextProps.activeEditComment?.comment_id &&
    prevProps.activeEditComment?.comment_media === nextProps.activeEditComment?.comment_media &&
    prevProps.activeReplyUser?.id === nextProps.activeReplyUser?.id &&
    prevProps.isEmojiPickerShowing === nextProps.isEmojiPickerShowing &&
    prevProps.isLoadingUpload === nextProps.isLoadingUpload &&
    prevProps.allowComments === nextProps.allowComments &&
    prevProps.isKeyboardVisible === nextProps.isKeyboardVisible &&
    prevProps.keyboardHeight === nextProps.keyboardHeight &&
    prevProps.chatInputRef === nextProps.chatInputRef &&
    prevProps.onUserSelect === nextProps.onUserSelect &&
    prevProps.onPickImages === nextProps.onPickImages &&
    prevProps.onEmojiPicker === nextProps.onEmojiPicker &&
    prevProps.onCloseEmojiWindow === nextProps.onCloseEmojiWindow &&
    prevProps.onRemoveMediaFile === nextProps.onRemoveMediaFile &&
    prevProps.onDeleteEditCommentPhoto === nextProps.onDeleteEditCommentPhoto &&
    prevProps.onCreateComment === nextProps.onCreateComment &&
    prevProps.onCreateReplyComment === nextProps.onCreateReplyComment &&
    prevProps.onEditComment === nextProps.onEditComment &&
    prevProps.onEmojiInsert === nextProps.onEmojiInsert &&
    prevProps.getCurrentValue === nextProps.getCurrentValue
  );
});

CommentInput.displayName = 'CommentInput';

export default CommentInput;
