import type { RefObject } from 'react';
import type { PlayerState, IWaveformRef } from '@simform_solutions/react-native-audio-waveform';

export interface ReplyingToMessage {
  id: string;
  content: string;
  senderName: string;
  replyType?: 'text' | 'image' | 'video' | 'file';
  thumbnailUrl?: string;
}

export interface GroupMember {
  user_id: string;
  username: string;
  /** Full name for display and mention matching (match full name first, then username). */
  name?: string;
}

export interface MessageInputBarProps {
  onSend?: (message: string, mentionedUserIds?: string[]) => void;
  onAttachmentPress?: () => void;
  onEmojiPress?: () => void;
  onMicrophonePress?: () => void;
  message?: string;
  setMessage?: (message: string) => void;
  isEmojiPickerVisible?: boolean;
  setIsEmojiPickerVisible?: (visible: boolean) => void;
  onEmojiSelect?: (emoji: string) => void;
  onCloseEmojiPicker?: () => void;
  isForwarding?: boolean;
  isEditing?: boolean;
  editingMessageId?: string;
  originalMessage?: string;
  onSaveEdit?: (messageId: string, newContent: string) => void;
  onCancelEdit?: () => void;
  isReplying?: boolean;
  replyingToMessage?: ReplyingToMessage;
  onCancelReply?: () => void;
  onTypingChange?: (isTyping: boolean) => void;
  chatId?: string;
  recordingMode?: 'audio' | 'video';
  onRecordingModeToggle?: () => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  onRecordingCancel?: () => void;
  onRecordingSend?: () => void;
  onRecordingLock?: () => void;
  onRecordingPause?: () => void;
  onRecordingPlay?: () => void;
  onPlaybackStateChange?: (state: PlayerState) => void;
  onStaticWaveformLoadState?: (loaded: boolean) => void;
  isRecording?: boolean;
  isRecordingStarting?: boolean;
  isRecordingLocked?: boolean;
  isRecordingPaused?: boolean;
  isPlayingAudio?: boolean;
  recordingTime?: number;
  recordingPath?: string | null;
  maxRecordingDuration?: number;
  isRecordingStopped?: boolean;
  staticWaveformRef?: RefObject<IWaveformRef | null>;
  isTyping?: boolean;
  canSendVoice?: boolean;
  canSendVideoMessage?: boolean;
  sendDisabledDueToSlowMode?: boolean;
  slowModeCooldownRemainingSeconds?: number;
  groupMembers?: GroupMember[];
  isGroupChat?: boolean;
  /** When false, the @ mention sheet is not shown (e.g. until messages are loaded). Default true. */
  messagesLoaded?: boolean;
  /** Override input placeholder (e.g. "44 messages left..." for paid chat). */
  placeholder?: string;
}
