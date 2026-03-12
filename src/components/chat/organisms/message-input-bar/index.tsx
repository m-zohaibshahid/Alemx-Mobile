import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  TextInput,
  Keyboard,
  Animated,
  useWindowDimensions,
  Platform,
} from 'react-native';
import AnimatedReanimated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { COLORS } from 'lib/colors';
import { getMentionedUserIds } from 'lib/utils/mentions';
import type { MessageInputBarProps, GroupMember } from './types';
import { MentionList } from './components/MentionList';
import { ReplyPreviewBar } from './components/ReplyPreviewBar';
import { EditPreviewBar } from './components/EditPreviewBar';
import { MessageTextInput } from './components/MessageTextInput';
import { RecordingCancelButton } from './components/RecordingCancelButton';
import { RecordingPreviewBar } from './components/RecordingPreviewBar';
import { RecordingActiveBar } from './components/RecordingActiveBar';
import { InputBarActionButton } from './components/InputBarActionButton';
import { RecordingPauseOverlay } from './components/RecordingPauseOverlay';

function formatRecordingTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function MessageInputBar({
  onSend,
  onAttachmentPress,
  onEmojiPress,
  message: controlledMessage,
  setMessage: controlledSetMessage,
  isEmojiPickerVisible: controlledIsEmojiPickerVisible,
  setIsEmojiPickerVisible: controlledSetIsEmojiPickerVisible,
  isForwarding = false,
  isEditing = false,
  editingMessageId,
  originalMessage = '',
  onSaveEdit,
  onCancelEdit,
  isReplying = false,
  replyingToMessage,
  onCancelReply,
  onTypingChange,
  chatId,
  recordingMode = 'audio',
  onRecordingModeToggle,
  onRecordingStart,
  onRecordingCancel,
  onRecordingSend,
  onRecordingLock,
  onRecordingPause,
  onRecordingPlay,
  onPlaybackStateChange,
  onStaticWaveformLoadState,
  isRecording = false,
  isRecordingStarting = false,
  isRecordingLocked = false,
  isRecordingPaused = false,
  isPlayingAudio = false,
  recordingTime = 0,
  recordingPath = null,
  isRecordingStopped = false,
  staticWaveformRef,
  sendDisabledDueToSlowMode = false,
  groupMembers = [],
  isGroupChat = false,
  messagesLoaded = true,
  placeholder,
}: MessageInputBarProps) {
  const [internalMessage, setInternalMessage] = useState('');
  const [internalIsEmojiPickerVisible, setInternalIsEmojiPickerVisible] = useState(false);
  const [hasLineBreak, setHasLineBreak] = useState(false);
  const [showMentionList, setShowMentionList] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const mentionStartIndexRef = useRef<number>(0);
  const inputRef = useRef<TextInput>(null);
  const layout = useWindowDimensions();
  const overlayHeight = layout.height * 0.4;
  const inputTranslateY = useRef(new Animated.Value(0)).current;
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);
  const lastTypingTimeRef = useRef<number>(0);

  const mentionSheetProgress = useSharedValue(0);
  const [mentionSheetMounted, setMentionSheetMounted] = useState(false);
  const setMentionSheetMountedFalse = useCallback(() => setMentionSheetMounted(false), []);

  const mentionSheetMaxHeight = overlayHeight * 0.6;
  const mentionSheetOffsetX = layout.width * 0.3;

  useEffect(() => {
    if (showMentionList && isGroupChat && messagesLoaded) {
      setMentionSheetMounted(true);
      mentionSheetProgress.value = withTiming(1, { duration: 250 });
    } else if (!showMentionList && mentionSheetMounted) {
      mentionSheetProgress.value = withTiming(
        0,
        { duration: 400 },
        (finished) => {
          if (finished) runOnJS(setMentionSheetMountedFalse)();
        }
      );
    }
  }, [
    showMentionList,
    isGroupChat,
    messagesLoaded,
    mentionSheetMounted,
    mentionSheetProgress,
    setMentionSheetMountedFalse,
  ]);

  const mentionSheetAnimatedStyle = useAnimatedStyle(() => {
    const p = mentionSheetProgress.value;
    return {
      height: p * mentionSheetMaxHeight,
      overflow: 'hidden' as const,
      transform: [
        { translateX: (1 - p) * -mentionSheetOffsetX },
        { translateY: (1 - p) * mentionSheetMaxHeight },
      ],
      opacity: p,
    };
  });

  const message = controlledMessage !== undefined ? controlledMessage : internalMessage;
  const setMessage = controlledSetMessage ?? setInternalMessage;
  const isEmojiPickerVisible =
    controlledIsEmojiPickerVisible !== undefined
      ? controlledIsEmojiPickerVisible
      : internalIsEmojiPickerVisible;
  const setIsEmojiPickerVisible =
    controlledSetIsEmojiPickerVisible ?? setInternalIsEmojiPickerVisible;

  const showSendButton = useMemo(() => {
    return (
      isEditing ||
      isReplying ||
      (message != null && message.trim().length > 0) ||
      isForwarding
    );
  }, [message, isForwarding, isEditing, isReplying]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isEditing]);

  useEffect(() => {
    if (isReplying && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isReplying]);

  useEffect(() => {
    Animated.timing(inputTranslateY, {
      toValue: isEmojiPickerVisible ? -overlayHeight : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isEmojiPickerVisible, inputTranslateY, overlayHeight]);

  function handleSend() {
    if (isEditing && editingMessageId != null && onSaveEdit) {
      onSaveEdit(editingMessageId, message.trim());
    } else if (message.trim() && onSend) {
      const trimmed = message.trim();
      const mentionedUserIds =
        isGroupChat && groupMembers.length > 0 ? getMentionedUserIds(trimmed, groupMembers) : [];
      onSend(trimmed, mentionedUserIds);
      setMessage('');
      setHasLineBreak(false);
      inputRef.current?.blur();
      Keyboard.dismiss();
      setIsEmojiPickerVisible(false);
    }
    if (isTypingRef.current && onTypingChange) {
      isTypingRef.current = false;
      onTypingChange(false);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }

  function handleEmojiPress() {
    Keyboard.dismiss();
    setIsEmojiPickerVisible(!isEmojiPickerVisible);
    onEmojiPress?.();
  }

  function handleTextChange(text: string) {
    setMessage(text);

    if (isGroupChat && groupMembers.length > 0) {
      const trimmed = text.trim();
      // Don't show tag container when input is empty
      if (trimmed.length === 0) {
        setShowMentionList(false);
      } else {
        // Use the *last* @ so we always work on the current mention being typed (avoids trimming previous mention's last character)
        const lastAtIndex = text.lastIndexOf('@');
        if (lastAtIndex !== -1) {
          const rawFilter = text.slice(lastAtIndex + 1).trimEnd();
          const segmentStart = lastAtIndex;
          mentionStartIndexRef.current = segmentStart;
          setMentionFilter(rawFilter);
          const q = rawFilter.toLowerCase();
          const matchesSome = groupMembers.some((m) => {
            const nameMatch = (m.name ?? '').toLowerCase().includes(q) || (m.name ?? '').toLowerCase().startsWith(q);
            const usernameMatch = (m.username ?? '').toLowerCase().startsWith(q);
            return nameMatch || usernameMatch;
          });
          setShowMentionList(rawFilter === '' || matchesSome);
        } else {
          setShowMentionList(false);
        }
      }
    } else {
      setShowMentionList(false);
    }

    setHasLineBreak(text.includes('\n'));

    if (!onTypingChange || !chatId) return;
    const now = Date.now();
    lastTypingTimeRef.current = now;
    if (!isTypingRef.current && text.trim().length > 0) {
      isTypingRef.current = true;
      onTypingChange(true);
      isTypingRef.current = false;
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (
        isTypingRef.current &&
        Date.now() - lastTypingTimeRef.current >= 3000
      ) {
        isTypingRef.current = false;
        onTypingChange(false);
      }
    }, 1500);
  }

  function handleContentSizeChange(event: { nativeEvent: { contentSize: { height: number } } }) {
    const { height } = event.nativeEvent.contentSize;
    const singleLineHeight = 38;
    if (height > singleLineHeight + 10) {
      setHasLineBreak(true);
    } else if (!message.includes('\n')) {
      setHasLineBreak(false);
    }
  }

  const filteredMentionMembers = useMemo(() => {
    if (mentionFilter === '') return groupMembers;
    const q = mentionFilter.toLowerCase();
    return groupMembers.filter((m) => {
      const nameMatch = (m.name ?? '').trim().length > 0 &&
        ((m.name ?? '').toLowerCase().includes(q) || (m.name ?? '').toLowerCase().startsWith(q));
      const usernameMatch = (m.username ?? '').toLowerCase().startsWith(q);
      return nameMatch || usernameMatch;
    });
  }, [groupMembers, mentionFilter]);

  function handleSelectMention(member: GroupMember) {
    const start = mentionStartIndexRef.current;
    const tail = message.slice(start);
    const mentionSegmentMatch = tail.match(/(?:^|\s)@(.*)/);
    const matchLen = mentionSegmentMatch?.[0]?.length ?? 0;
    const before = message.slice(0, start);
    const after = message.slice(start + matchLen);
    const displayName = (member.name && member.name.trim()) ? member.name.trim() : (member.username ?? '');
    const hasSpaceBefore = start > 0 && message[start - 1] === ' ';
    const insert = start === 0 ? `@${displayName} ` : hasSpaceBefore ? `@${displayName} ` : ` @${displayName} `;
    setMessage(before + insert + after);
    setShowMentionList(false);
    setMentionFilter('');
    inputRef.current?.focus();
  }

  const formattedTime = formatRecordingTime(recordingTime);

  const leftButtonVariant =
    isRecording && !isRecordingPaused
      ? 'cancel'
      : isRecordingPaused || isRecordingStopped
        ? 'trash'
        : 'attachment';

  const actionButtonVariant = ((): 'edit' | 'send' | 'recording-send' | 'mic' | 'video' => {
    if (isEditing) return 'edit';
    if (isReplying || showSendButton) return 'send';
    return recordingMode === 'audio' ? 'mic' : 'video';
  })();

  return (
    <Animated.View
      style={[
        {
          backgroundColor: COLORS.bottomSheetBg,
          minHeight: Platform.OS === 'ios' ? 58 : 74,
        },
        { transform: [{ translateY: inputTranslateY }] },
      ]}
    >
      {mentionSheetMounted && isGroupChat && messagesLoaded && (message?.trim()?.length ?? 0) > 0 && (
        <View
          pointerEvents={showMentionList ? 'auto' : 'none'}
          style={{ overflow: 'hidden' }}
        >
          <AnimatedReanimated.View style={mentionSheetAnimatedStyle}>
            <MentionList
              members={filteredMentionMembers}
              onSelect={handleSelectMention}
              maxHeight={mentionSheetMaxHeight}
              highlightText={mentionFilter}
            />
          </AnimatedReanimated.View>
        </View>
      )}

      {isReplying && replyingToMessage != null && (
        <ReplyPreviewBar
          message={replyingToMessage}
          onCancel={onCancelReply ?? (() => { })}
        />
      )}

      {isEditing && (
        <EditPreviewBar
          originalMessage={originalMessage}
          onCancel={onCancelEdit ?? (() => { })}
        />
      )}

      <View className="flex-row items-end px-3 py-3">
        <RecordingCancelButton
          isRecordingLocked={isRecordingLocked}
          isRecording={isRecording}
          variant={leftButtonVariant}
          onPress={
            leftButtonVariant === 'attachment'
              ? onAttachmentPress ?? (() => { })
              : onRecordingCancel ?? (() => { })
          }
          disabled={leftButtonVariant === 'attachment' && (isEditing || isRecording)}
        />

        {(isRecordingPaused || isRecordingStopped) && (
          <RecordingPreviewBar
            recordingTime={recordingTime}
            recordingPath={recordingPath}
            isPlayingAudio={isPlayingAudio}
            formattedTime={formattedTime}
            waveformRef={staticWaveformRef}
            onPlayPause={onRecordingPlay ?? (() => { })}
            onPlaybackStateChange={onPlaybackStateChange}
            onWaveformLoadState={onStaticWaveformLoadState}
          />
        )}

        {(isRecording || isRecordingStarting) && !isRecordingPaused && !isRecordingStopped && (
          <RecordingActiveBar formattedTime={formattedTime} />
        )}

        {!isRecordingPaused && !isRecordingStopped && !isRecording && !isRecordingStarting && (
          <MessageTextInput
            value={message}
            onChangeText={handleTextChange}
            onContentSizeChange={handleContentSizeChange}
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            onEmojiPress={handleEmojiPress}
            onSubmitEditing={handleSend}
            inputRef={inputRef}
            hasLineBreak={hasLineBreak}
            isFocused={isInputFocused}
            placeholder={placeholder}
          />
        )}

        <View className="ml-3 relative">
          {isRecordingLocked && !isRecordingStopped && (
            <RecordingPauseOverlay
              isPaused={isRecordingPaused}
              onPress={onRecordingPause ?? (() => { })}
            />
          )}
          <InputBarActionButton
            variant={actionButtonVariant}
            onPress={
              actionButtonVariant === 'edit' || actionButtonVariant === 'send'
                ? handleSend
                : () => { }
            }
            disabled={sendDisabledDueToSlowMode}
            onRecordingModeToggle={onRecordingModeToggle}
            onRecordingStart={onRecordingStart}
            onRecordingCancel={onRecordingCancel}
            onRecordingLock={onRecordingLock}
            onRecordingSend={onRecordingSend}
            isRecordingLocked={isRecordingLocked}
            isRecordingPaused={isRecordingPaused}
            isRecordingStopped={isRecordingStopped}
            isRecording={isRecording}
            isRecordingStarting={isRecordingStarting}
          />
        </View>
      </View>
    </Animated.View>
  );
}
