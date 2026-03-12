import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StatusBar,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  TouchableOpacity,
  Alert,
  Modal,
  Pressable,
  FlatList,
  AppState,
  type AppStateStatus,
  ImageBackground,
  Keyboard,
  BackHandler,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';
import {
  removeChat,
  clearMessagesForChat,
  setGroupPermissions,
  updateGroupPermissions,
  setGroupMembersForGroup,
  addRecentFilesToChat,
} from 'store/redux/chatSlice';
import useUser from 'store/user';

import { FlashList, type FlashListRef } from '@shopify/flash-list';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import {
  Waveform,
  type IWaveformRef,
  PlayerState,
} from '@simform_solutions/react-native-audio-waveform';
import ImageView from 'react-native-image-viewing';
import { viewDocument } from '@react-native-documents/viewer';
import BottomSheet from '@gorhom/bottom-sheet';

import { useChat } from 'hooks/useChat';
import { useChatSync } from 'hooks/useChatSync';
import { useSimpleChat } from 'hooks/useSimpleChat';
import { useGroupChat } from 'hooks/useGroupChat';
import { useVoiceRecording } from 'hooks/useVoiceRecording';

import {
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  pinMessage,
  unpinMessage,
  reportMessage,
} from 'services/chat';

import {
  muteChat,
  unmuteChat,
  setAutoDelete,
  getAutoDelete,
  clearMessages,
} from 'services/chat/chats';

import {
  leaveGroup,
  deleteGroup,
  getGroup,
  getGroupPermissions,
  getGroupReactionSettings,
  getHideMembersSetting,
  getGroupAuditLogs,
  type GroupAuditLogEntry,
} from 'services/chat/groups';

import { markMessageAsDelivered } from 'services/chat/read-receipts';
import {
  uploadMultipleMediaToS3,
  registerMultiplePendingMedia,
  getMessageTypeFromMediaType,
  type LocalMediaItem,
  getMimeTypeFromFilename,
} from 'services/chat/media';
import {
  getUsersPresence,
  type Presence,
} from 'services/chat/presence';
import type {
  ReactionAddedEvent,
  ReactionRemovedEvent,
  PresenceResponseEvent,
  PresenceData,
} from 'services/chat/websocket';

import compressionService, {
  type MediaFile,
} from 'services/compression/compressionService';

import { navigationRef } from 'lib/utils/navigation';
import { COLORS } from 'lib/colors';
import { parseUTCTimestamp } from 'lib/utils/date';
import {
  showCopiedToast,
  showWarningToast,
  showErrorToast,
  showSuccessToast,
} from 'lib/utils/toast';
import { downloadChatImageToDevice } from 'lib/utils/downloadChatImageToDevice';
import { getViewerFileTypeForPlatform } from 'lib/utils/viewer-file-type';
import { getFileSize, formatFileSize } from 'lib/utils/compression';

import {
  getAudioPath,
  setAudioPath,
  getAllAudioPaths,
  getMediaPath,
  setMediaPath,
  removeMediaPath,
} from 'lib/storage/chatMediaCacheStorage';
import { getMediaDownloadUrl } from 'services/chat/media';

import {
  shouldSaveMediaToGallery,
  getChatMediaDownloadDirectory,
  ensureChatMediaDownloadDirectory,
} from 'lib/storage/chatMediaVisibilityStorage';


import { MessagesHeader } from 'components/chat/organisms/messages-header';
import { MessageInputBar } from 'components/chat/organisms/message-input-bar';
import { MessagesList } from 'components/chat/organisms/messages-list';
import { MessagesSkeleton } from 'components/chat/organisms/messages-skeleton';
import { PinnedMessagesModal } from 'components/chat/organisms/pinned-messages-modal';
import { ChatMediaViewerModal } from 'components/chat/organisms/chat-media-viewer-modal';
import { ReportMessageModal } from 'components/chat/organisms/report-message-modal';
import { ReadReceiptsModal } from 'components/chat/organisms/read-receipts-modal';

import { MessageRowWrapper } from 'components/chat/atoms/message-row-wrapper';

import { MessageBubble } from 'components/chat/molecules/message-bubble';
import { MediaMessageBubble } from 'components/chat/molecules/media-message-bubble';
import { FileMessageBubble } from 'components/chat/molecules/file-message-bubble';
import { AudioMessageBubble } from 'components/chat/molecules/audio-message-bubble';
import { DateSeparator } from 'components/chat/molecules/date-separator';
import { ForwardedMessage } from 'components/chat/molecules/forwarded-message';
import { MessageContextMenu } from 'components/chat/molecules/message-context-menu';
import { DeleteMessageModal } from 'components/chat/molecules/delete-message-modal';
import { PinMessageModal } from 'components/chat/molecules/pin-message-modal';
import { PinnedMessages } from 'components/chat/molecules/pinned-messages';
import { SelectionActionBar } from 'components/chat/molecules/selection-action-bar';
import { SendRestrictedNotice } from 'components/chat/molecules/send-restricted-notice';
import { MessagesEmptyState } from 'components/chat/molecules/messages-empty-state';
import { SearchNoResultsState } from 'components/chat/molecules/search-no-results-state';
import { MessageReactionBar } from 'components/chat/molecules/message-reaction-bar';
import {
  MessageLongPressOverlay,
  type ContextAction,
} from 'components/chat/molecules/message-long-press-overlay';
import { MoreMenuModal } from 'components/chat/molecules/more-menu-modal';
import { CustomDateTimePicker } from 'components/chat/molecules/custom-datetime-picker';
import { MuteDurationModal } from 'components/chat/molecules/mute-duration-modal';
import { ClearMessagesModal } from 'components/chat/molecules/clear-messages-modal';
import {
  AutoDeleteModal,
  durationApiToDisplayLabel,
} from 'components/chat/molecules/auto-delete-modal';

import EmojiOverlay from 'components/chat/emoji-overlay';
import GeneralModal from 'components/GeneralModal';
import LoadingModal from 'components/modals/loading';
import MediaPicker, {
  type MediaPickerHandle,
} from 'components/media-picker';
import { SearchResultItem } from 'components/chat/molecules/search-result-item';
import SearchBar from 'components/ui/search-bar';

import type { MediaItem } from 'components/gallery-selector';

import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import BackgroundImage from 'assets/images/chat-bg.png';

/** Messages can only be edited within 10 minutes of creation */
const EDIT_MESSAGE_WINDOW_MS = 10 * 60 * 1000;

/** Human-readable text for group audit log actions (in-chat system messages) */
const AUDIT_ACTION_TEXT: Record<string, string> = {
  MEMBER_ADDED: 'A member was added to the group',
  MEMBER_REMOVED: 'A member was removed from the group',
  ADMIN_PROMOTED: 'A member was added as admin',
  ADMIN_DEMOTED: 'A member was removed from admin',
  GROUP_CREATED: 'Group was created',
  GROUP_UPDATED: 'Group was updated',
  INVITE_LINK_CREATED: 'An invite link was created',
  INVITE_LINK_REVOKED: 'An invite link was revoked',
  CHAT_HISTORY_UPDATED: 'Chat history setting was updated',
  PERMISSIONS_UPDATED: 'Permissions were updated',
  APPROVAL_REQUESTED: 'A join request was submitted',
  APPROVAL_APPROVED: 'A join request was approved',
  APPROVAL_REJECTED: 'A join request was rejected',
};

function formatAuditActionForChat(action: string): string {
  return AUDIT_ACTION_TEXT[action] ?? action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function getDateSeparatorLabel(timestamp: number): string {
  const d = new Date(timestamp);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msgDayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  if (msgDayStart === todayStart) return 'Today';
  if (msgDayStart === todayStart - oneDayMs) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** On Android, local file paths need file:// prefix for Image to display; iOS already uses file://. */
function imageUriForViewer(uri: string): string {
  if (!uri || typeof uri !== 'string') return uri;
  if (Platform.OS !== 'android') return uri;
  if (uri.startsWith('http://') || uri.startsWith('https://') || uri.startsWith('file://')) return uri;
  if (uri.startsWith('/')) return 'file://' + uri;
  return uri;
}

type AuditListItem = { type: 'audit'; id: string; action: string; created_at: string; text: string; timestamp: number };


function MessagesScreen({
  route,
  navigation
}: RootStackScreenProps<'Messages'>) {
  const params = route.params || {};
  const userId = params.userId;
  const groupId = params.groupId;
  const routeChatId = params.chatId;
  const groupName = params.groupName;
  const groupAvatar = params.groupAvatar;
  const memberCount = params.memberCount;
  const linkPreview = params.linkPreview;
  const from = params.from;
  const initialPresenceStatus = params.presenceStatus;
  const initialLastSeen = params.lastSeen;
  const userData = params.userData;
  const enableSearch = params.enableSearch || false;
  const { isSynced } = useChatSync();
  const {
    getChatMessages,
    getChat,
    addMessage,
    removeMessage,
    setSelectedChat,
    setLoadingMessages,
    isLoadingMessages,
    updateChat,
    updateMessage,
    setAutoDeleteSettings,
    updateAutoDeleteSettings,
    subscribeToWebSocket,
    setTypingStatus,
    clearTypingStatus,
    typingStatus,
    sendTypingIndicator,
    getPresenceViaWebSocket,
    messages: reduxMessagesState,
    messagesOrder: reduxMessagesOrder
  } = useChat();


  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const user = useUser(state => state.user);
  const simpleChat = useSimpleChat();
  const groupChat = useGroupChat();
  const currentUserInfo = useMemo(() => user ? {
    username: user.nickname || user.username || user.name || 'User',
    avatar: user.avatar || user.profile_image || user.profile_photo
  } : undefined, [user?.username, user?.name, user?.avatar, user?.profile_image]);

  const isGroupChat = !!groupId;

  const { createGroup } = groupChat;
  const currentUserId = user?.user_id || user?.id || null;

  const bottomSheetRef = useRef<BottomSheet>(null);
  const currentUserIdRef = useRef(currentUserId);
  const currentUserInfoRef = useRef(currentUserInfo);
  const groupChatRef = useRef(groupChat);
  const simpleChatRef = useRef(simpleChat);
  const justEnteredSelectionModeRef = useRef(false);
  const moreButtonRef = useRef<View>(null);
  const openingDocumentRef = useRef(false);
  const listRef = useRef<FlashListRef<ReduxMessage | { type: 'date'; dateSeparator: string; id: string } | { type: 'audit'; id: string; text: string; created_at: string; timestamp: number }>>(null);
  const hasScrolledToBottomRef = useRef<Record<string, boolean>>({});
  const initialScrollDoneRef = useRef<Record<string, boolean>>({});
  const lastMessageCountRef = useRef<Record<string, number>>({});
  const isNearBottomRef = useRef<boolean>(true);
  const previousTypingStatusRef = useRef<boolean>(false);
  const hasLoadedOnceRef = useRef<Record<string, boolean>>({});
  const showScrollToBottomButtonRef = useRef(false);
  const audioPlayerRefs = useRef<Map<string, IWaveformRef>>(new Map());
  const auditLogsFetchedForRef = useRef<Set<string>>(new Set());
  const scrollToMessageIdAfterSearchRef = useRef<string | null>(null);
  /** True only while this Messages screen is focused; used to avoid marking messages as read when user is on Chats list */
  const isFocusedRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      return () => {
        isFocusedRef.current = false;
      };
    }, [])
  );

  const [message, setMessage] = useState('');
  const [isEmojiPickerVisible, setIsEmojiPickerVisible] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ReduxMessage | null>(null);
  const [contextMenuPosition, setContextMenuPosition] = useState<{ x: number; y: number; width: number } | undefined>(undefined);
  const [reactionBarVisible, setReactionBarVisible] = useState(false);
  const [longPressOverlayVisible, setLongPressOverlayVisible] = useState(false);
  const [longPressOverlayShowPinOptions, setLongPressOverlayShowPinOptions] = useState(false);
  const [longPressOverlayShowSeenBy, setLongPressOverlayShowSeenBy] = useState(false);
  const [reactionBarPosition, setReactionBarPosition] = useState<{ x: number; y: number; width: number } | undefined>(undefined);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<ReduxMessage | null>(null);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [messageToPin, setMessageToPin] = useState<ReduxMessage | null>(null);
  const [pinModalPosition, setPinModalPosition] = useState<{ x: number; y: number; width: number } | undefined>(undefined);
  const [editingMessage, setEditingMessage] = useState<ReduxMessage | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [replyingToMessage, setReplyingToMessage] = useState<ReduxMessage | null>(null);
  const [replyingToUserName, setReplyingToUserName] = useState<string | null>(null);
  const [otherUserPresence, setOtherUserPresence] = useState<Presence | null>(() => {
    if (initialPresenceStatus) {
      return {
        user_id: userId || '',
        status: initialPresenceStatus,
        last_seen: initialLastSeen
      };
    }
    return null;
  });
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedMessageIds, setSelectedMessageIds] = useState<Set<string>>(new Set());
  const [deleteSelectionModalVisible, setDeleteSelectionModalVisible] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState<ReduxMessage[]>([]); // Dummy array, not persisted
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  const [pinnedMessagesModalVisible, setPinnedMessagesModalVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [messageToReport, setMessageToReport] = useState<ReduxMessage | null>(null);
  const [readReceiptsModalVisible, setReadReceiptsModalVisible] = useState(false);
  const [messageForReadReceipts, setMessageForReadReceipts] = useState<ReduxMessage | null>(null);
  const [readReceiptsModalPosition, setReadReceiptsModalPosition] = useState<{ x: number; y: number; width: number } | undefined>(undefined);
  const [recordingMode, setRecordingMode] = useState<'audio' | 'video'>('audio');
  const [searchText, setSearchText] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(enableSearch);
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);
  const [moreMenuPosition, setMoreMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [muteModalVisible, setMuteModalVisible] = useState(false);
  const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false);
  const [clearMessagesModalVisible, setClearMessagesModalVisible] = useState(false);
  const [secretChatModalVisible, setSecretChatModalVisible] = useState(false);
  const [autoDeleteModalVisible, setAutoDeleteModalVisible] = useState(false);
  const [selectedAutoDelete, setSelectedAutoDelete] = useState<string>('off');
  const [leaveGroupModalVisible, setLeaveGroupModalVisible] = useState(false);
  const [deleteGroupModalVisible, setDeleteGroupModalVisible] = useState(false);
  const [isOwnerOrAdmin, setIsOwnerOrAdmin] = useState(false);
  const [slowModeCooldownEndByChat, setSlowModeCooldownEndByChat] = useState<Record<string, number>>({});
  const [slowModeCooldownTick, setSlowModeCooldownTick] = useState(0);
  const [chatMediaViewerVisible, setChatMediaViewerVisible] = useState(false);
  const [chatMediaViewerItems, setChatMediaViewerItems] = useState<Array<{ id: string; url: string; type: 'image' | 'video' }>>([]);
  const [chatMediaViewerInitialIndex, setChatMediaViewerInitialIndex] = useState(0);
  const [imageViewingVisible, setImageViewingVisible] = useState(false);
  const [imageViewingImages, setImageViewingImages] = useState<Array<{ uri: string }>>([]);
  const [imageViewingIndex, setImageViewingIndex] = useState(0);
  const [imageViewingMediaContext, setImageViewingMediaContext] = useState<Array<{ mediaId?: string; url: string; isSentByMe?: boolean }>>([]);
  const [imageViewingSaving, setImageViewingSaving] = useState(false);
  const [openingDocument, setOpeningDocument] = useState(false);
  const [localChatId, setLocalChatId] = useState<string>(() => {
    return isGroupChat ? (groupId || '') : (routeChatId || '');
  });
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [showScrollToBottomButton, setShowScrollToBottomButton] = useState(false);
  const scrollButtonOpacity = useSharedValue(0);
  const scrollToBottomButtonStyle = useAnimatedStyle(() => ({
    opacity: scrollButtonOpacity.value,
  }));

  const [auditLogsByGroupId, setAuditLogsByGroupId] = useState<Record<string, GroupAuditLogEntry[]>>({});

  const [playingAudioMessageId, setPlayingAudioMessageId] = useState<string | null>(null);
  const [cachedAudioPaths, setCachedAudioPaths] = useState<Map<string, string>>(new Map());

  const chatId = localChatId;

  const dispatch = useDispatch();
  const autoDeleteSettings = useSelector((state: RootState) =>
    chatId ? state.chat?.autoDeleteByGroup?.[chatId] : undefined
  );
  const groupPermissions = useSelector((state: RootState) =>
    isGroupChat && chatId ? state.chat?.permissionsByGroup?.[chatId] : undefined
  );
  const groupMembersForMention = useSelector((state: RootState) =>
    isGroupChat && chatId ? (state.chat?.groupMembersByGroup?.[chatId] ?? []) : []
  );
  const downloadingMessageIds = useSelector((state: RootState) =>
    state.chat?.downloadingMessageIds ?? []
  );

  const sendAudioMessage = useCallback(
    async (mediaIds: string[], replyToMessageId?: string) => {
      if (isGroupChat) {
        await groupChat.sendMessageViaWebSocket(chatId, '', 'AUDIO', mediaIds, replyToMessageId);
      } else {
        await simpleChat.sendMessageViaWebSocket(chatId, '', 'AUDIO', mediaIds, replyToMessageId);
      }
    },
    [isGroupChat, chatId, groupChat, simpleChat]
  );


  const voiceRecording = useVoiceRecording({
    chatId,
    currentUserId,
    currentUserInfo: currentUserInfo ?? null,
    isGroupChat,
    replyingToMessage,
    getChatMessages,
    addMessage,
    updateMessage,
    removeMessage,
    sendAudioMessage,
    setReplyingToMessage,
    setReplyingToUserName,
    groupPermissions,
    setSlowModeCooldownEndByChat,
    navigation: { addListener: (ev: string, cb: () => void) => navigation.addListener(ev as any, cb) },
    setIsSending,
    onScrollToEnd: () => listRef.current?.scrollToEnd({ animated: true }),
  });

  const {
    isRecording,
    isRecordingStarting,
    isRecordingStopped,
    isRecordingLocked,
    isRecordingPaused,
    isPlayingAudio,
    recordingTime,
    recordingPath,
    liveWaveformRef,
    staticWaveformRef,
    handleStartRecording,
    handleStopRecording,
    handleSendRecording,
    handleCancelRecording,
    handleLockRecording,
    handlePauseRecording,
    handlePlayRecording,
    handlePlaybackStateChange,
    handleStaticWaveformLoadState,
    stopRecordingAndKeepVisible,
    maxRecordingDurationMs,
  } = voiceRecording;


  useEffect(() => {
    const newChatId = isGroupChat ? (groupId || '') : (routeChatId || '');
    if (newChatId && newChatId !== localChatId) {
      setLocalChatId(newChatId);
    }
  }, [groupId, routeChatId, isGroupChat]);



  const chat = useMemo(() => {
    if (chatId) {
      return getChat(chatId);
    }
    return null;
  }, [chatId, getChat]);

  useEffect(() => {
    currentUserIdRef.current = currentUserId;
    currentUserInfoRef.current = currentUserInfo;
    groupChatRef.current = groupChat;
    simpleChatRef.current = simpleChat;
  }, [currentUserId, currentUserInfo, groupChat, simpleChat]);


  const handleSaveViewedImage = useCallback(
    async (imageIndex: number) => {
      const ctx = imageViewingMediaContext[imageIndex];
      if (!ctx) return;
      setImageViewingSaving(true);
      try {
        const result = await downloadChatImageToDevice({ url: ctx.url, mediaId: ctx.mediaId });
        if (result.success) {
          showSuccessToast(result.alreadySaved ? 'Already saved' : 'Saved to device');
        } else {
          showErrorToast(result.error ?? 'Failed to save');
        }
      } finally {
        setImageViewingSaving(false);
      }
    },
    [imageViewingMediaContext]
  );

  const ImageViewFooter = useCallback(
    ({ imageIndex }: { imageIndex: number }) => {
      const ctx = imageViewingMediaContext[imageIndex];
      if (ctx?.isSentByMe) return null;
      return (
        <View style={{ padding: 16, paddingBottom: 32, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <TouchableOpacity
            onPress={() => handleSaveViewedImage(imageIndex)}
            disabled={imageViewingSaving}
            style={{ paddingVertical: 10, paddingHorizontal: 20, backgroundColor: COLORS.primary, borderRadius: 8 }}
            activeOpacity={0.7}
          >
            {imageViewingSaving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      );
    },
    [handleSaveViewedImage, imageViewingSaving, imageViewingMediaContext]
  );

  const handleChatMediaPress = useCallback(
    (mediaItems: Array<{ id: string; url: string; type: string }>, initialIndex: number, isSentByMe?: boolean) => {
      if (isSelectionMode) return;
      if (!mediaItems || mediaItems.length === 0) return;
      const items: Array<{ id: string; url: string; type: 'image' | 'video' }> = mediaItems.map((m) => ({
        id: m.id,
        url: m.url,
        type: (m.type?.toLowerCase() ?? 'image') === 'video' ? 'video' : 'image',
      }));
      const index = Math.max(0, Math.min(initialIndex, items.length - 1));
      const allImages = items.every((i) => i.type === 'image');
      if (allImages && items.length > 0) {
        setImageViewingImages(items.map((i) => ({ uri: imageUriForViewer(getMediaPath(i.id) || i.url) })));
        setImageViewingMediaContext(items.map((i) => ({ mediaId: i.id, url: i.url, isSentByMe })));
        setImageViewingIndex(index);
        setImageViewingVisible(true);
        return;
      }
      setChatMediaViewerItems(items.map((i) => ({ ...i, url: getMediaPath(i.id) || i.url })));
      setChatMediaViewerInitialIndex(index);
      setChatMediaViewerVisible(true);
    },
    [isSelectionMode]
  );


  const openPdfOrDocument = useCallback(
    async (remoteUrl: string, fileName: string, mimeType: string, mediaId?: string) => {
      if (openingDocumentRef.current) return;

      openingDocumentRef.current = true;
      setOpeningDocument(true);
      try {
        const safeName =
          fileName.replace(/[^a-zA-Z0-9._-]/g, '_') ||
          `doc_${Date.now()}`;

        const baseDir = RNFS.CachesDirectoryPath;
        const localPath = `${baseDir}/${Date.now()}_${safeName}`;
        const existsBefore = await RNFS.exists(localPath);
        if (existsBefore) {
          await RNFS.unlink(localPath);
        }
        const download = await RNFS.downloadFile({
          fromUrl: remoteUrl,
          toFile: localPath,
          background: false,
          discretionary: true,
        });
        const result = await download.promise;
        if (result.statusCode !== 200) {
          throw new Error(`Download failed: ${result.statusCode}`);
        }
        const stats = await RNFS.stat(localPath);

        if (!stats.size || Number(stats.size) < 100) {
          await RNFS.unlink(localPath);
          throw new Error('Downloaded file is empty or corrupted');
        }

        const fileUri =
          Platform.OS === 'android'
            ? `file://${localPath}`
            : localPath;

        if (mediaId) {
          setMediaPath(mediaId, fileUri);
        }
        const viewerFileType =
          getViewerFileTypeForPlatform(
            mimeType || 'application/octet-stream',
            fileName
          ) || 'application/octet-stream';

        await viewDocument({
          uri: fileUri,
          // mimeType: viewerFileType,
          grantPermissions: 'read',
        });

      } catch (err: any) {
        console.error('Error opening document:', err);
        showErrorToast(err?.message || 'Could not open file');
      } finally {
        openingDocumentRef.current = false;
        setOpeningDocument(false);
      }
    },
    []
  );

  const handleFileMessagePress = useCallback(
    async (msg: ReduxMessage, urlOverride?: string) => {
      const url = urlOverride ?? msg.fileUrl ?? msg.mediaUrl ?? (msg.attachments?.[0] as any)?.url;
      if (!url) {
        showErrorToast('File is not available');
        return;
      }
      const fileName = msg.fileName || url.split('/').pop() || 'file';
      const mimeType = (msg.attachments?.[0] as any)?.mime_type || getMimeTypeFromFilename(fileName) || 'application/octet-stream';
      const mime = mimeType.toLowerCase();

      if (mime.startsWith('image/')) {
        setImageViewingImages([{ uri: imageUriForViewer(getMediaPath(msg.mediaIds?.[0] ?? '') || url) }]);
        setImageViewingMediaContext([{ mediaId: msg.mediaIds?.[0], url, isSentByMe: msg.isSent }]);
        setImageViewingIndex(0);
        setImageViewingVisible(true);
        return;
      }
      if (mime.startsWith('video/')) {
        setChatMediaViewerItems([{ id: msg.mediaIds?.[0] ?? msg.id, url, type: 'video' }]);
        setChatMediaViewerInitialIndex(0);
        setChatMediaViewerVisible(true);
        return;
      }

      const mediaId = msg.mediaIds?.[0];
      if (mediaId) {
        const cachedPath = getMediaPath(mediaId);
        if (cachedPath) {
          const filePath = cachedPath.replace('file://', '');
          try {
            const exists = await RNFS.exists(filePath);
            if (exists) {
              const fileUri = Platform.OS === 'android' ? filePath : (cachedPath.startsWith('file://') ? cachedPath : `file://${filePath}`);
              const viewerFileType = getViewerFileTypeForPlatform(mimeType || 'application/octet-stream', fileName) ?? 'application/octet-stream';
              await viewDocument({
                uri: fileUri,
                // mimeType: viewerFileType,
                grantPermissions: 'read',
                headerTitle: fileName
              });
              return;
            }
            removeMediaPath(mediaId);
          } catch (error) {
            removeMediaPath(mediaId);
          }
        }
      }
      let downloadUrl = url;
      if (mediaId) {
        try {
          const res = await getMediaDownloadUrl(mediaId);
          if (res?.download_url) {
            downloadUrl = res.download_url;
          }
        } catch (err) {
          showErrorToast(err?.message || 'Could not open file');
          return;
        }
      }
      await openPdfOrDocument(downloadUrl, fileName, mimeType, mediaId);
    },
    [openPdfOrDocument]
  );

  const durationApiToUi = useCallback((apiDuration: string | undefined): string => {
    if (!apiDuration || apiDuration === 'off') return 'off';
    const map: Record<string, string> = {
      '1d': '1day', '1w': '1week', '1m': '1month',
      '3m': '3months', '6m': '6months', '1y': '1year'
    };
    return map[apiDuration] ?? 'off';
  }, []);

  const handleMoreMenuPress = useCallback(() => {
    if (moreButtonRef.current) {
      (moreButtonRef.current as any).measureInWindow((x: number, y: number, width: number, height: number) => {
        setMoreMenuPosition({
          x: x + width / 2,
          y: y + height,
        });
        setMoreMenuVisible(true);
      });
    }
  }, []);

  const handleMoreMenuClose = useCallback(() => {
    setMoreMenuVisible(false);
    setMoreMenuPosition(null);
  }, []);

  const handleMoreMenuSelect = useCallback((action: string) => {
    handleMoreMenuClose();

    setTimeout(() => {
      if (action === 'share') {
        // TODO: Implement share functionality
        console.log('Share pressed');
      } else if (action === 'group-call') {
        // Disabled - do nothing
        console.log('Group call disabled');
      } else if (action === 'audio-call') {
        // Disabled - do nothing
        console.log('Audio call disabled');
      } else if (action === 'video-call') {
        // Disabled - do nothing
        console.log('Video call disabled');
      } else if (action === 'profile') {
        const currentChatData = chatData;
        if (isGroupChat && groupId && currentChatData) {
          navigation.navigate('GroupChatProfileView', {
            groupId,
            chatId,
            groupName: groupName || currentChatData.name,
            groupAvatar: groupAvatar || currentChatData.avatar,
            memberCount: memberCount || currentChatData.memberCount,
          });
        } else if (!isGroupChat && userId && currentChatData) {
          navigation.navigate('PublicProfile', {
            screen: 'Profile',
            params: {
              id: userId,
            },
          });
        }
      } else if (action === 'mute') {
        if (isMuted) {
          handleUnmuteChat();
        } else {
          setMuteModalVisible(true);
        }
      } else if (action === 'search') {
        setIsSearchFocused(true);
      } else if (action === 'secret-chat') {
        setSecretChatModalVisible(true);
      } else if (action === 'auto-delete') {
        setAutoDeleteModalVisible(true);
      } else if (action === 'clear-messages') {
        setClearMessagesModalVisible(true);
      } else if (action === 'report') {
        // TODO: Implement report functionality
        console.log('Report pressed');
      } else if (action === 'leave-group') {
        setLeaveGroupModalVisible(true);
      } else if (action === 'delete-group') {
        setDeleteGroupModalVisible(true);
      }
    }, 150);
  }, [handleMoreMenuClose, navigation, isGroupChat, groupId, chatId, groupName, groupAvatar, memberCount, userId, userData, otherUserPresence, isMuted]);

  const handleLeaveGroup = useCallback(async () => {
    if (!chatId) return;
    try {
      const response = await leaveGroup(chatId);
      if (response.success) {
        setLeaveGroupModalVisible(false);
        Alert.alert('Success', 'Group left successfully.', [
          {
            text: 'OK',
            onPress: () => {
              dispatch(removeChat(chatId));
              navigationRef.navigate('BottomTabs', {
                screen: 'ChatsStack',
                params: { screen: 'Chats' },
              });
            },
          },
        ]);
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to leave group. Please try again.';
      console.error('Failed to leave group:', error);
      Alert.alert('Cannot Leave Group', errorMessage);
    }
  }, [chatId, dispatch, navigation]);

  const handleDeleteGroup = useCallback(async () => {
    if (!chatId) return;
    try {
      const response = await deleteGroup(chatId);
      if (response.success) {
        dispatch(removeChat(chatId));
        setDeleteGroupModalVisible(false);
        navigationRef.navigate('BottomTabs', {
          screen: 'ChatsStack',
          params: { screen: 'Chats' },
        });
      }
    } catch (error) {
      console.error('Failed to delete group:', error);
    }
  }, [chatId, dispatch, navigation]);

  const handleClearMessages = useCallback(async () => {
    if (!chatId) return;
    try {
      const response = await clearMessages(chatId);
      if (response.success) {
        dispatch(clearMessagesForChat(chatId));
        setClearMessagesModalVisible(false);
      }
    } catch (error) {
      console.error('Failed to clear messages:', error);
    }
  }, [chatId]);

  const handleMuteChat = useCallback(async (durationOrTimestamp: string) => {
    if (!chatId) return;

    try {
      let muteRequest: { duration: '1h' | '8h' | '1d' | '3d' | 'forever' | 'custom'; custom_timestamp?: string } = {
        duration: '1h'
      };

      if (durationOrTimestamp === '1hour') {
        muteRequest.duration = '1h';
      } else if (durationOrTimestamp === '8hours') {
        muteRequest.duration = '8h';
      } else if (durationOrTimestamp === '1day') {
        muteRequest.duration = '1d';
      } else if (durationOrTimestamp === '3days') {
        muteRequest.duration = '3d';
      } else if (durationOrTimestamp === 'forever') {
        muteRequest.duration = 'forever';
      } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(durationOrTimestamp)) {
        muteRequest.duration = 'custom';
        muteRequest.custom_timestamp = durationOrTimestamp;
      }

      const response = await muteChat(chatId, muteRequest);

      if (response.success) {
        updateChat(chatId, { isMuted: true });
        setMuteModalVisible(false);
        console.log('✅ Chat muted successfully:', chatId);
      } else {
        console.error('❌ Failed to mute chat:', response);
      }
    } catch (error) {
      console.error('❌ Error muting chat:', error);
    }
  }, [chatId, updateChat]);

  const handleUnmuteChat = useCallback(async () => {
    if (!chatId) return;

    try {
      const response = await unmuteChat(chatId);

      if (response.success) {
        updateChat(chatId, { isMuted: false });
        console.log('✅ Chat unmuted successfully:', chatId);
      } else {
        console.error('❌ Failed to unmute chat:', response);
      }
    } catch (error) {
      console.error('❌ Error unmuting chat:', error);
    }
  }, [chatId, updateChat]);

  const handleMuteOptionSelect = useCallback((value: string) => {
    if (value === 'custom') {
      setMuteModalVisible(false);
      requestAnimationFrame(() => {
        setTimeout(() => {
          setIsDateTimePickerVisible(true);
        }, 100);
      });
      return;
    }
    setMuteModalVisible(false);
    handleMuteChat(value);
  }, [handleMuteChat]);

  const handleDateTimeConfirm = useCallback((date: Date) => {
    handleMuteChat(date.toISOString());
    setIsDateTimePickerVisible(false);
  }, [handleMuteChat]);

  const handleDateTimePickerClose = useCallback(() => {
    setIsDateTimePickerVisible(false);
  }, []);

  const handleMuteModalClose = useCallback(() => {
    setMuteModalVisible(false);
    setIsDateTimePickerVisible(false);
  }, []);

  const handleAutoDelete = useCallback(async (value: string) => {
    if (!chatId) return;

    try {
      let apiDuration: 'off' | '1d' | '1w' | '1m' | '3m' | '6m' | '1y' = 'off';

      if (value === 'off') {
        apiDuration = 'off';
      } else if (value === '1day') {
        apiDuration = '1d';
      } else if (value === '1week') {
        apiDuration = '1w';
      } else if (value === '1month') {
        apiDuration = '1m';
      } else if (value === '3months') {
        apiDuration = '3m';
      } else if (value === '6months') {
        apiDuration = '6m';
      } else if (value === '1year') {
        apiDuration = '1y';
      }

      const response = await setAutoDelete(chatId, { duration: apiDuration });

      if (response.success) {
        setSelectedAutoDelete(value);
        setAutoDeleteModalVisible(false);
        updateAutoDeleteSettings({
          groupId: chatId,
          duration: apiDuration,
          auto_delete_after: response.auto_delete_after
        });
        console.log('✅ Auto-delete set successfully:', chatId, apiDuration);
      } else {
        console.error('❌ Failed to set auto-delete:', response);
      }
    } catch (error) {
      console.error('❌ Error setting auto-delete:', error);
    }
  }, [chatId, updateAutoDeleteSettings]);

  const canSendMessages = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    const sendMessages = groupPermissions?.permissions?.send_messages;
    return sendMessages !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.send_messages]);

  const canSendVoice = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    return groupPermissions?.permissions?.send_voice !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.send_voice]);

  const canSendVideoMessage = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    return groupPermissions?.permissions?.send_video_messages !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.send_video_messages]);

  const canPinMessages = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    return groupPermissions?.permissions?.pin_messages !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.pin_messages]);

  const reactionsEnabled = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    const reactions = groupPermissions?.reactions;
    if (!reactions) return false;
    const enabled = reactions.enabled === true || (reactions as any).reactions_enabled === true;
    return enabled;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.reactions]);

  const canSendPhotos = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    return groupPermissions?.permissions?.send_photos !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.send_photos]);

  const canSendVideos = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    return groupPermissions?.permissions?.send_videos !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.send_videos]);

  const canSendFiles = useMemo(() => {
    if (!isGroupChat) return true;
    if (isOwnerOrAdmin) return true;
    return groupPermissions?.permissions?.send_files !== false;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.permissions?.send_files]);

  const slowModeCooldownEnd = chatId ? slowModeCooldownEndByChat[chatId] : undefined;
  const sendDisabledDueToSlowMode = useMemo(() => {
    if (!isGroupChat || !groupPermissions?.slow_mode?.enabled) return false;
    if (isOwnerOrAdmin) return false;
    const end = slowModeCooldownEnd;
    return typeof end === 'number' && Date.now() < end;
  }, [isGroupChat, isOwnerOrAdmin, groupPermissions?.slow_mode?.enabled, slowModeCooldownEnd, slowModeCooldownTick]);
  const slowModeCooldownRemainingSeconds = useMemo(() => {
    if (!sendDisabledDueToSlowMode || typeof slowModeCooldownEnd !== 'number') return 0;
    return Math.max(0, Math.ceil((slowModeCooldownEnd - Date.now()) / 1000));
  }, [sendDisabledDueToSlowMode, slowModeCooldownEnd, slowModeCooldownTick]);

  const messages = useMemo(() => {
    const order = reduxMessagesOrder[chatId] || [];
    const chatMessages = reduxMessagesState[chatId] || {};
    const reduxMessages = order.map(messageId => chatMessages[messageId]).filter(Boolean);

    // Filter messages by search text if search is active
    let filteredMessages = reduxMessages ?? [];
    if (searchText.trim() && isSearchFocused) {
      const searchLower = searchText.toLowerCase().trim();
      filteredMessages = reduxMessages.filter((msg) => {
        if (msg.content && msg.content.toLowerCase().includes(searchLower)) return true;
        if (msg.senderName && msg.senderName.toLowerCase().includes(searchLower)) return true;
        if (msg.fileName && msg.fileName.toLowerCase().includes(searchLower)) return true;
        return false;
      });
    }

    const sortedMessages = [...filteredMessages].sort((a, b) => a.timestamp - b.timestamp);

    // Use same parseUTCTimestamp as messages so ordering is correct (created_at-based)
    const auditItems: AuditListItem[] =
      isGroupChat && groupId && !searchText.trim()
        ? (auditLogsByGroupId[groupId] ?? []).map((log) => {
          const raw = log.created_at;
          const timestamp =
            typeof raw === 'number'
              ? raw < 1e12
                ? raw * 1000
                : raw
              : parseUTCTimestamp(raw);
          return {
            type: 'audit' as const,
            id: `audit-${log.id}`,
            action: log.action,
            created_at: typeof raw === 'string' ? raw : new Date(timestamp).toISOString(),
            text: formatAuditActionForChat(log.action),
            timestamp,
          };
        })
        : [];

    type Combined = { kind: 'msg'; t: number; msg: ReduxMessage } | { kind: 'audit'; t: number; audit: AuditListItem };
    const combined: Combined[] = [
      ...sortedMessages.map((msg) => ({ kind: 'msg' as const, t: msg.timestamp, msg })),
    ].sort((a, b) => a.t - b.t);

    if (combined.length === 0) {
      return [];
    }

    const formatted: Array<ReduxMessage | AuditListItem | { type: 'date'; dateSeparator: string; id: string }> = [];
    let lastDate: string | null = null;

    combined.forEach((entry) => {
      const t = entry.t;
      const dateStr = getDateSeparatorLabel(t);
      if (dateStr !== lastDate) {
        formatted.push({ type: 'date', dateSeparator: dateStr, id: `date-${dateStr}-${t}` });
        lastDate = dateStr;
      }
      if (entry.kind === 'msg') formatted.push(entry.msg);
    });

    return formatted;
  }, [chatId, reduxMessagesState, reduxMessagesOrder, searchText, isSearchFocused, isGroupChat, groupId, auditLogsByGroupId]);

  // Search results for list view (only messages, no date separators)
  const searchResults = useMemo(() => {
    if (!searchText.trim() || !isSearchFocused) {
      return [];
    }

    const order = reduxMessagesOrder[chatId] || [];
    const chatMessages = reduxMessagesState[chatId] || {};
    const reduxMessages = order.map(messageId => chatMessages[messageId]).filter(Boolean);

    if (!reduxMessages || reduxMessages.length === 0) {
      return [];
    }

    const searchLower = searchText.toLowerCase().trim();
    const filteredMessages = reduxMessages.filter((msg) => {
      // Search in message content
      if (msg.content && msg.content.toLowerCase().includes(searchLower)) {
        return true;
      }
      // Search in sender name
      if (msg.senderName && msg.senderName.toLowerCase().includes(searchLower)) {
        return true;
      }
      // Search in file name if it's a file message
      if (msg.fileName && msg.fileName.toLowerCase().includes(searchLower)) {
        return true;
      }
      return false;
    });

    // Sort by timestamp (newest first for search results)
    return [...filteredMessages].sort((a, b) => b.timestamp - a.timestamp);
  }, [chatId, reduxMessagesState, reduxMessagesOrder, searchText, isSearchFocused]);

  // Extract pinned messages from Redux state - automatically updates when messages change
  const computedPinnedMessages = useMemo(() => {
    if (!chatId) return [];

    const reduxMessages = getChatMessages(chatId);

    // Filter messages that are pinned (either for everyone or for the current user)
    const pinned = reduxMessages.filter((msg) => {
      // Message is pinned if:
      // 1. It's pinned for everyone (visible to all), OR
      // 2. It's pinned for the current user (for_me - personal pin)
      return msg.isPinnedForEveryone === true || msg.isPinnedForMe === true;
    });

    // Sort pinned messages by pinnedAt timestamp (most recent first)
    const sortedPinned = [...pinned].sort((a, b) => {
      const aTime = a.pinnedAt ? new Date(a.pinnedAt).getTime() : 0;
      const bTime = b.pinnedAt ? new Date(b.pinnedAt).getTime() : 0;
      return bTime - aTime; // Descending order (newest first)
    });

    return sortedPinned;
  }, [chatId, reduxMessagesState, reduxMessagesOrder, getChatMessages]);

  // Memoize replyingToMessage prop (include replyType and thumbnailUrl for media replies)
  const replyingToMessageProp = useMemo(() => {
    if (!replyingToMessage) return undefined;

    let displayName: string;
    if (replyingToMessage.senderId === currentUserId) {
      displayName = 'You';
    } else if (replyingToUserName) {
      displayName = replyingToUserName;
    } else if (replyingToMessage.senderName && replyingToMessage.senderName !== 'Unknown') {
      displayName = replyingToMessage.senderName;
    } else {
      displayName = 'Loading...';
    }

    let replyType: 'text' | 'image' | 'video' | 'file' | undefined;
    let thumbnailUrl: string | undefined;
    const typeStr = String((replyingToMessage as any).type ?? '').toLowerCase();
    const mediaItems = (replyingToMessage as any).mediaItems;
    const attachments = (replyingToMessage as any).attachments;
    const firstMedia = mediaItems?.[0];
    const firstAtt = attachments?.find((a: any) => ['IMAGE', 'VIDEO'].includes(String(a?.type).toUpperCase()));
    if (firstMedia) {
      replyType = /video/i.test(firstMedia.type ?? '') ? 'video' : 'image';
      thumbnailUrl = firstMedia.thumbnailUrl ?? firstMedia.url;
    } else if (firstAtt) {
      replyType = (firstAtt.type || '').toUpperCase() === 'VIDEO' ? 'video' : 'image';
      thumbnailUrl = (firstAtt as any).thumbnail_url ?? (firstAtt as any).thumbnail ?? firstAtt.url;
    } else if (typeStr === 'file') {
      replyType = 'file';
    } else if ((typeStr === 'image' || typeStr === 'video') && (replyingToMessage.mediaUrl || replyingToMessage.mediaIds?.[0])) {
      replyType = typeStr as 'image' | 'video';
      thumbnailUrl = replyingToMessage.mediaUrl ?? undefined;
    }

    return {
      id: replyingToMessage.id,
      content: replyingToMessage.content ?? '',
      senderName: displayName,
      ...(replyType && { replyType }),
      ...(thumbnailUrl && { thumbnailUrl }),
    };
  }, [replyingToMessage, replyingToUserName, currentUserId]);

  const chatData = useMemo(() => {
    const chat = getChat(chatId);
    if (isGroupChat) {
      const liveMemberCount = chat?.members && Array.isArray(chat.members) ? chat.members.length : undefined;
      return {
        name: chat?.name || groupName || 'Group Chat',
        avatar: chat?.avatar ?? groupAvatar ?? undefined,
        memberCount: liveMemberCount ?? memberCount ?? 0,
        unreadCount: chat?.unreadCount || 0.
      };
    } else {
      let lastSeenText = 'Last seen recently';
      if (otherUserPresence) {
        if (otherUserPresence.status === 'online') {
          lastSeenText = 'Online';
        } else if (otherUserPresence.last_seen) {
          const lastSeenDate = new Date(otherUserPresence.last_seen);
          const now = new Date();
          const diffInMinutes = (now.getTime() - lastSeenDate.getTime()) / (1000 * 60);

          if (diffInMinutes < 1) {
            lastSeenText = 'Just now';
          } else if (diffInMinutes < 60) {
            lastSeenText = `Last seen ${Math.floor(diffInMinutes)} minute${Math.floor(diffInMinutes) === 1 ? '' : 's'} ago`;
          } else if (diffInMinutes < 1440) {
            lastSeenText = `Last seen ${Math.floor(diffInMinutes / 60)} hour${Math.floor(diffInMinutes / 60) === 1 ? '' : 's'} ago`;
          } else {
            lastSeenText = `Last seen ${Math.floor(diffInMinutes / 1440)} day${Math.floor(diffInMinutes / 1440) === 1 ? '' : 's'} ago`;
          }
        }
      }

      let displayName = 'User';

      if (chat?.name) {
        displayName = chat.name;
      } else if (chat?.otherUserUsername) {
        displayName = chat.otherUserUsername;
      } else if (chat?.name) {
        if (chat.otherUserId && chat.otherUserId !== currentUserId) {
          displayName = chat.name;
        } else if (userId && userId !== currentUserId) {
          displayName = chat.name;
        } else {
          displayName = userData?.name || 'User';
        }
      } else if (userData?.name) {
        displayName = userData.name;
      }

      let displayAvatar: string | undefined = undefined;

      const isPlaceholderAvatar = (url: string | undefined | null): boolean => {
        if (!url) return true;
        return url.includes('example.com/avatar');
      };

      // For direct chats, prioritize otherUserAvatar (from members array, same source as typing indicator)
      if (chat?.otherUserAvatar && !isPlaceholderAvatar(chat.otherUserAvatar)) {
        displayAvatar = chat.otherUserAvatar;
      } else if (userData?.avatar && !isPlaceholderAvatar(userData.avatar)) {
        displayAvatar = userData.avatar;
      } else if (chat?.avatar && !isPlaceholderAvatar(chat.avatar)) {
        displayAvatar = chat.avatar;
      }
      // If all are placeholders or missing, Avatar component will show initials

      return {
        name: displayName,
        avatar: displayAvatar,
        lastSeen: lastSeenText,
        presence: otherUserPresence, // Include presence in chatData for easy access
        unreadCount: chat?.unreadCount || 0
      };
    }
  }, [chatId, isGroupChat, groupName, groupAvatar, memberCount, getChat, otherUserPresence, userData, userId, currentUserId]);

  const availableActions = useMemo(() => {
    if (!isSelectionMode || selectedMessageIds.size === 0) {
      return {};
    }

    // Get the first selected message to determine available actions
    const firstSelectedIds = Array.from(selectedMessageIds);
    const firstSelectedMessage = messages.find(
      (item): item is ReduxMessage => 'id' in item && firstSelectedIds.includes(item.id)
    );

    if (!firstSelectedMessage) {
      return {};
    }

    const isSent = firstSelectedMessage.senderId === currentUserId;
    const isDeleted = firstSelectedMessage.isDeleted;
    const hasContent = !!firstSelectedMessage.content;
    const isSingleSelection = selectedMessageIds.size === 1;

    // Get all selected messages to check for deleted status
    const allSelectedIds = Array.from(selectedMessageIds);
    const selectedMessages = messages.filter(
      (item): item is ReduxMessage => 'id' in item && allSelectedIds.includes(item.id)
    );

    // Check if ANY selected message is deleted
    const hasDeletedMessage = selectedMessages.some(msg => msg.isDeleted);

    // For deleted messages, only show delete
    if (hasDeletedMessage) {
      return { delete: true };
    }

    const actions: {
      reply?: boolean;
      copy?: boolean;
      pin?: boolean;
      edit?: boolean;
      delete?: boolean;
      report?: boolean;
      'seen-by'?: boolean;
    } = {};

    // Reply - only for single selection, non-deleted messages
    if (isSingleSelection && !hasDeletedMessage) {
      actions.reply = true;
    }

    // Copy - only if message has content AND only one message is selected AND not deleted
    if (hasContent && isSingleSelection && !hasDeletedMessage) {
      actions.copy = true;
    }

    // Pin - only show if at least one selected message is not pinned AND no deleted messages
    if (!hasDeletedMessage) {
      const hasUnpinnedMessage = selectedMessages.some(msg => !msg.isPinnedForMe && !msg.isPinnedForEveryone);

      if (hasUnpinnedMessage) {
        actions.pin = true;
      }
    }

    const withinEditWindow =
      firstSelectedMessage.timestamp != null &&
      Date.now() - firstSelectedMessage.timestamp <= EDIT_MESSAGE_WINDOW_MS;
    if (isSent && isSingleSelection && hasContent && !isDeleted && withinEditWindow) {
      actions.edit = true;
    }

    // Delete - always available
    actions.delete = true;

    // Report - only for received messages
    if (!isSent && isSingleSelection) {
      actions.report = true;
    }

    // Seen-by - only for group chats, single selection, sent messages with read receipts
    if (isGroupChat && isSingleSelection && isSent && !hasDeletedMessage && firstSelectedMessage.readReceipts && firstSelectedMessage.readReceipts.length > 0) {
      (actions as any)['seen-by'] = true;
    }

    return actions;
  }, [isSelectionMode, selectedMessageIds, messages, currentUserId, isGroupChat]);


  useEffect(() => {
    if (!chatId) return;
    getAutoDelete(chatId)
      .then((res) => {
        if (res.success && res.duration !== undefined) {
          setAutoDeleteSettings({ groupId: chatId, duration: res.duration, auto_delete_after: res.auto_delete_after });
          setSelectedAutoDelete(durationApiToUi(res.duration));
        }
      })
      .catch(() => { });
  }, [chatId, setAutoDeleteSettings, durationApiToUi]);

  useEffect(() => {
    if (autoDeleteSettings?.duration !== undefined) {
      setSelectedAutoDelete(durationApiToUi(autoDeleteSettings.duration));
    }
  }, [autoDeleteSettings?.duration, durationApiToUi]);

  useEffect(() => {
    if (isGroupChat && chatId && !chat) {
      // Chat was removed (user left the group), navigate to Chats
      navigationRef.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: { screen: 'Chats' },
      });
    }
  }, [isGroupChat, chatId, chat]);


  useEffect(() => {
    if (!isGroupChat || !chatId) return;
    getGroup(chatId)
      .then((res) => {
        if (res.success && res.group) {
          if (user?.id) {
            const currentUserId = user.id.toString();
            const isOwner = res.group.owner_id === currentUserId;
            const isAdmin = (res.group.admin_ids || []).some((id: string) => id.toString() === currentUserId);
            setIsOwnerOrAdmin(isOwner || isAdmin);
          }
          updateChat(chatId, {
            ...((res.group as any).chat_history_visible !== undefined && { chat_history_visible: (res.group as any).chat_history_visible }),
            ownerId: res.group.owner_id,
            adminIds: res.group.admin_ids || [],
          });
          const members = res.group.members;
          if (members && members.length > 0) {
            const memberIds = members.map((m: { user_id: string }) => m.user_id);
            updateChat(chatId, { members: memberIds });
            getUsersPresence(memberIds)
              .then((presenceResponse: { presence?: Array<{ user_id: string; status?: string; last_seen?: string }> }) => {
                const presenceMap = new Map(
                  (presenceResponse.presence || []).map((p) => [p.user_id, p])
                );
                const membersWithPresence = members.map((member: any) => ({
                  user_id: member.user_id,
                  username: member.username,
                  name: member.name ?? member.full_name,
                  userImage: member.userImage,
                  is_admin: member.is_admin,
                  is_creator: member.is_creator,
                  joined_at: member.joined_at,
                  status: presenceMap.get(member.user_id)?.status as 'online' | 'offline' | 'away' | 'busy' | undefined,
                  lastSeen: presenceMap.get(member.user_id)?.last_seen,
                }));
                dispatch(setGroupMembersForGroup({ groupId: chatId, members: membersWithPresence }));
              })
              .catch(() => {
                dispatch(setGroupMembersForGroup({
                  groupId: chatId,
                  members: members.map((m: any) => ({
                    user_id: m.user_id,
                    username: m.username,
                    name: m.name,
                    userImage: m.userImage,
                    is_admin: m.is_admin,
                    is_creator: m.is_creator,
                    joined_at: m.joined_at,
                  })),
                }));
              });
          }
        }
      })
      .catch(() => { });
  }, [isGroupChat, chatId, user?.id, dispatch, updateChat]);


  useEffect(() => {
    if (!isGroupChat || !chatId) return;
    getGroupPermissions(chatId)
      .then((res) => {
        if (res.success) {
          const rawReactions = (res as any).reactions;
          const reactions = rawReactions
            ? {
              enabled: rawReactions.enabled ?? rawReactions.reactions_enabled ?? true,
              mode: rawReactions.mode ?? rawReactions.reactions_mode ?? 'ALL',
              allowed_reactions: rawReactions.allowed_reactions ?? [],
            }
            : undefined;
          dispatch(setGroupPermissions({
            groupId: chatId,
            permissions: res.permissions,
            slow_mode: res.slow_mode,
            reactions,
          }));
        }
      })
      .catch(() => { });
  }, [isGroupChat, chatId, dispatch]);

  // Fetch hide-members setting when opening a group (GET /api/groups/:groupId/settings/hide-members)
  useEffect(() => {
    if (!isGroupChat || !chatId) return;
    getHideMembersSetting(chatId)
      .then((res) => {
        if (res.success && res.hide_members !== undefined) {
          dispatch(updateGroupPermissions({ groupId: chatId, hide_members: res.hide_members }));
        }
      })
      .catch(() => { });
  }, [isGroupChat, chatId, dispatch]);

  // Fetch reaction settings for group (GET /api/groups/:groupId/reactions) and store
  useEffect(() => {
    if (!isGroupChat || !chatId) return;
    getGroupReactionSettings(chatId)
      .then((res) => {
        if (res.success && res.settings) {
          dispatch(updateGroupPermissions({
            groupId: chatId,
            reactions: {
              enabled: res.settings.reactions_enabled,
              mode: res.settings.reactions_mode,
              allowed_reactions: res.settings.allowed_reactions,
            },
          }));
        }
      })
      .catch(() => { });
  }, [isGroupChat, chatId, dispatch]);


  useEffect(() => {
    if (!chatId || typeof slowModeCooldownEnd !== 'number') return;
    const now = Date.now();
    if (now >= slowModeCooldownEnd) return;
    const remaining = slowModeCooldownEnd - now;
    const t = setTimeout(() => {
      setSlowModeCooldownEndByChat(prev => {
        const next = { ...prev };
        delete next[chatId];
        return next;
      });
    }, remaining);
    return () => clearTimeout(t);
  }, [chatId, slowModeCooldownEnd]);

  useEffect(() => {
    if (!sendDisabledDueToSlowMode) return;
    const interval = setInterval(() => setSlowModeCooldownTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [sendDisabledDueToSlowMode]);

  const isMuted = useMemo(() => {
    return chat?.isMuted || false;
  }, [chat?.isMuted]);

  useEffect(() => {
    if (enableSearch) {
      setIsSearchFocused(true);
    }
  }, [enableSearch]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        try {
          changeNavigationBarColor?.('#131420', true);
        } catch (e) {
          console.warn('changeNavigationBarColor failed on focus:', e);
        }

        return () => {
          try {
            // @ts-ignore
            changeNavigationBarColor?.(COLORS.primaryBg, true);
          } catch (e) {
            console.warn('changeNavigationBarColor failed on blur:', e);
          }
        };
      }
    }, [])
  );

  const hasCachedMessagesInitial = chatId ? (reduxMessagesOrder[chatId]?.length || 0) > 0 : false;

  // When opening a chat, assume we start at the end so initial scroll-to-bottom runs and list opens at end
  useEffect(() => {
    if (chatId) {
      isNearBottomRef.current = true;
      showScrollToBottomButtonRef.current = false;
      setShowScrollToBottomButton(false);
      scrollButtonOpacity.value = 0;
    }
  }, [chatId]);

  useEffect(() => {
    if (chatId && !hasCachedMessagesInitial) {
      setLoadingMessages(true);
    }
  }, []);

  // Load messages when screen mounts
  useEffect(() => {
    if (!isSynced || !chatId) return;

    let isMounted = true;

    hasScrolledToBottomRef.current[chatId] = false;
    initialScrollDoneRef.current[chatId] = false;
    isNearBottomRef.current = true; // Start at bottom for new chat

    const loadMessages = async () => {
      const hasCachedMessages = (reduxMessagesOrder[chatId]?.length || 0) > 0;

      if (hasCachedMessages) {
        const reduxMessages = getChatMessages(chatId);
        const chat = getChat(chatId);

        // Check if there are new messages by comparing chat's lastMessageId with cached messages
        const lastCachedMessage = reduxMessages.length > 0
          ? reduxMessages[reduxMessages.length - 1]
          : null;

        // Check if chat has a newer message that's not in our cache
        const hasNewMessages = chat?.lastMessageId &&
          lastCachedMessage?.id !== chat.lastMessageId;

        if (hasNewMessages) {
          const lastMessageInRedux = reduxMessages.find(msg => msg.id === chat.lastMessageId);

          if (lastMessageInRedux) {
            console.log('💬 [Messages] New message already in Redux, using cached messages:', chat.lastMessageId);
            setLoadingMessages(false);
          } else {
            try {
              console.log('💬 [Messages] Reloading messages for chatId:', chatId, 'isGroupChat:', isGroupChat);
              let loadedMessages: ReduxMessage[] = [];
              if (isGroupChat) {
                loadedMessages = await groupChat.loadMessages(chatId);
              } else {
                loadedMessages = await simpleChat.loadMessages(chatId);
              }

              if (!isMounted) return;
            } catch (error) {
              console.error('❌ [Messages] Failed to reload messages:', error);
            }
          }
        } else {
          // No new messages, use cached messages without showing loading state
          setLoadingMessages(false);
        }
      } else {
        // No cached messages - loading state already set at mount time
        try {
          console.log('💬 [Messages] Loading messages for chatId:', chatId, 'isGroupChat:', isGroupChat);
          // Load messages
          let loadedMessages: ReduxMessage[] = [];
          if (isGroupChat) {
            loadedMessages = await groupChat.loadMessages(chatId);
          } else {
            loadedMessages = await simpleChat.loadMessages(chatId);
          }
          console.log('💬 [Messages] Loaded messages count:', loadedMessages.length);
          console.log('💬 [Messages] Loaded messages:', JSON.stringify(loadedMessages, null, 2));

          if (!isMounted) return;
        } catch (error) {
          console.error('❌ [Messages] Failed to load messages:', error);
        } finally {
          if (isMounted) {
            setLoadingMessages(false);
          }
        }
      }

      // Request presence for direct chats - use both WebSocket and HTTP API
      if (!isGroupChat && userId && userId !== currentUserId) {
        getPresenceViaWebSocket([userId]);

      }

      try {
        if (isGroupChat) {
          const chatMessages = getChatMessages(chatId);
          const unreadMessageIds = chatMessages
            .filter(msg =>
              msg.senderId !== currentUserId &&
              !msg.isRead &&
              !msg.isSent
            )
            .map(msg => msg.id);

          if (unreadMessageIds.length > 0) {
            await groupChat.markAsRead(chatId, unreadMessageIds);
          } else {
            await groupChat.markAsRead(chatId);
          }
        } else {
          const chatMessages = getChatMessages(chatId);
          const unreadMessageIds = chatMessages
            .filter(msg =>
              !msg.isSent &&
              msg.senderId !== currentUserId &&
              !msg.isRead
            )
            .map(msg => msg.id);

          if (unreadMessageIds.length > 0) {
            await simpleChat.markAsRead(chatId, unreadMessageIds);
          } else {
            await simpleChat.markAsRead(chatId);
          }
        }
      } catch (error) {
        console.warn('Failed to mark messages as read:', error);
      }

      // Sync delivery for received messages (e.g. arrived while app was killed) so senders get receipts
      const messages = getChatMessages(chatId);
      const received = messages.filter(
        (msg) => msg.senderId !== currentUserId && !msg.isSent
      );
      const toSync = received
        .filter((msg) => msg.status !== 'DELIVERED' && msg.status !== 'READ')
        .slice(-30);
      toSync.forEach((msg) => {
        markMessageAsDelivered(chatId, msg.id).catch(() => { });
      });
    };

    loadMessages();
    setSelectedChat(chatId);

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSynced, chatId, isGroupChat]);

  useEffect(() => {
    if (!isGroupChat || !groupId) return;
    if (auditLogsFetchedForRef.current.has(groupId)) return;
    auditLogsFetchedForRef.current.add(groupId);
    let isMounted = true;
    getGroupAuditLogs(groupId, { limit: 50, offset: 0 })
      .then((res) => {
        if (!isMounted) return;
        setAuditLogsByGroupId((prev) => ({ ...prev, [groupId]: res.logs ?? [] }));
      })
      .catch(() => {
        if (!isMounted) return;
        setAuditLogsByGroupId((prev) => ({ ...prev, [groupId]: [] }));
      });
    return () => {
      isMounted = false;
    };
  }, [isGroupChat, groupId]);

  useEffect(() => {
    if (isGroupChat || !userId || userId === currentUserId) return;

    const presenceInterval = setInterval(() => {
      getPresenceViaWebSocket([userId]);
    }, 60000); // 60 seconds

    return () => {
      clearInterval(presenceInterval);
    };
  }, [isGroupChat, userId, currentUserId, getPresenceViaWebSocket]);

  // Setup WebSocket listeners
  useEffect(() => {
    if (!isSynced || !chatId) return;

    let cleanup: (() => void) | undefined;

    if (isGroupChat) {
      // Subscribe to group
      groupChatRef.current.subscribeToGroup(chatId);

      // Setup WebSocket listeners
      cleanup = groupChatRef.current.setupWebSocketListeners(chatId);
    } else {
      // Setup WebSocket listeners for simple chat
      cleanup = simpleChatRef.current.setupWebSocketListeners(chatId);
    }

    const unsubscribeNewMessage = subscribeToWebSocket('message', (event) => {
      if (event.type === 'message') {
        console.log('messageEvent', event);
        const messageEvent = event as any;
        const messageChatId = messageEvent.message?.chat_group_id;
        const senderId = messageEvent.message?.sender_id || messageEvent.message?.sender_user_id;

        if (messageChatId && senderId !== currentUserId) {
          markMessageAsDelivered(messageChatId, messageEvent.message.id).catch(err => {
            console.warn('Failed to mark message as delivered:', err);
          });
        }
        if (messageChatId === chatId && senderId !== currentUserId && isFocusedRef.current) {
          setTimeout(async () => {
            try {
              if (isGroupChat) {
                await groupChatRef.current.markAsRead(chatId, [messageEvent.message.id]);
              } else {
                await simpleChatRef.current.markAsRead(chatId, [messageEvent.message.id]);
              }
              console.log('✅ Marked incoming message as read:', messageEvent.message.id);
            } catch (error) {
              console.warn('Failed to mark incoming message as read:', error);
            }
          }, 100);
        }
      }
    });

    // Listen for message_read events to update read status
    // When message_read is broadcasted, update the message read status
    const unsubscribeRead = subscribeToWebSocket('message_read', (event) => {
      if (event.type !== 'message_read') return;
      const messageReadEvent = event as {
        type: 'message_read';
        message_id: string;
        user_id: string;
        username?: string;
        name?: string;
        userImage?: string;
        read_at: string;
        group_id?: string;
      };
      const { message_id, user_id, group_id } = messageReadEvent;

      if (group_id && group_id !== chatId) return;

      const reduxMessages = getChatMessages(chatId);
      const messageInChat = reduxMessages.find(msg => msg.id === message_id);

      if (!group_id && !messageInChat) return;

      const chat = getChat(chatId);
      const isGroup = !!group_id;
      const memberCount = chat?.members?.length ?? 0;
      const expectedReadCount = isGroup && memberCount > 0 ? memberCount - 1 : 1;

      const newReceipt = {
        user_id,
        username: messageReadEvent.username ?? '',
        name: messageReadEvent.name ?? undefined,
        userImage: messageReadEvent.userImage,
        read_at: messageReadEvent.read_at,
      };

      if (messageInChat) {
        if (messageInChat.senderId === currentUserId && user_id !== currentUserId) {
          const existingReceipts = messageInChat.readReceipts || [];
          const hasReceipt = existingReceipts.some((r) => String(r.user_id) === String(user_id));
          const newReceipts = hasReceipt ? existingReceipts : [...existingReceipts, newReceipt];
          const allRead = newReceipts.length >= expectedReadCount;

          updateMessage(chatId, message_id, {
            readReceipts: newReceipts,
            status: allRead ? 'READ' : messageInChat.status,
            isRead: allRead,
          });

          const sortedMessages = [...reduxMessages].sort((a, b) => a.timestamp - b.timestamp);
          const readMessageTimestamp = messageInChat.timestamp;

          sortedMessages.forEach((msg) => {
            if (
              msg.senderId === currentUserId &&
              msg.isSent &&
              msg.timestamp <= readMessageTimestamp &&
              msg.id !== message_id
            ) {
              const er = msg.readReceipts || [];
              const hasR = er.some((r) => String(r.user_id) === String(user_id));
              const nr = hasR ? er : [...er, newReceipt];
              const allReadMsg = nr.length >= expectedReadCount;
              updateMessage(chatId, msg.id, {
                readReceipts: nr,
                status: allReadMsg ? 'READ' : msg.status,
                isRead: allReadMsg,
              });
            }
          });

          if (chat && allRead && chat.lastMessageId === message_id) {
            updateChat(chatId, { unreadCount: 0, lastMessageStatus: 'READ' });
          } else if (chat && chat.lastMessageSenderId === currentUserId && !isGroup) {
            updateChat(chatId, { lastMessageStatus: 'READ' });
          }
        } else if (user_id === currentUserId && !messageInChat.isSent) {
          updateMessage(chatId, message_id, { isRead: true });
          updateChat(chatId, { unreadCount: 0 });
        }
      }
    });

    const unsubscribeDelivered = subscribeToWebSocket('message_delivered', (event) => {
      if (event.type === 'message_delivered') {
        const ev = event as { type: 'message_delivered'; message_id: string; group_id: string };
        if (ev.group_id === chatId) {
          console.log('===message_delivered:', ev);
          updateMessage(chatId, ev.message_id, { status: 'DELIVERED', isRead: false });
          const c = getChat(chatId);
          if (c?.lastMessageId === ev.message_id) {
            updateChat(chatId, { lastMessageStatus: 'DELIVERED' });
          }
        }
      }
    });
    const unsubscribeDeliveredAck = subscribeToWebSocket('message_delivered_ack', (event) => {
      if (event.type === 'message_delivered_ack') {
        const ev = event as { type: 'message_delivered_ack'; message_id: string };
        const messages = getChatMessages(chatId);
        const found = messages.find(m => m.id === ev.message_id);
        if (found && found.status !== 'READ' && !found.isRead) {
          updateMessage(chatId, ev.message_id, { status: 'DELIVERED', isRead: false });
          const c = getChat(chatId);
          if (c?.lastMessageId === ev.message_id) {
            updateChat(chatId, { lastMessageStatus: 'DELIVERED' });
          }
        }
      }
    });

    // Keep statuses in sync for sent/delivered/read via socket
    const unsubscribeSent = subscribeToWebSocket('message_sent', (event) => {
      if (event.type === 'message_sent') {
        const messageChatId = (event as any).message?.chat_group_id;
        const messageId = (event as any).message?.id;
        const rawStatus = (event as any).message?.status;
        // Normalize status to uppercase (handle both 'SENT' and 'sent' from backend)
        const messageStatus = rawStatus ? rawStatus.toUpperCase() : 'SENT';
        const isFromCurrentUser = currentUserId && ((event as any).message?.sender_id === currentUserId || (event as any).message?.sender_user_id === currentUserId);

        // Only update status for messages sent by current user
        if (messageChatId && messageId && isFromCurrentUser) {
          const chatMessages = getChatMessages(messageChatId);
          const socketMessage = (event as any).message;
          const socketMessageContent = socketMessage?.content ?? '';
          const socketMediaIds = socketMessage?.media_ids;
          let pendingMessage = chatMessages.find(msg =>
            (msg.id.startsWith('temp-') || msg.status === 'PENDING') &&
            (msg.content === socketMessageContent || (socketMessageContent === '' && !msg.content)) &&
            msg.isSent &&
            msg.senderId === currentUserId
          );
          if (!pendingMessage && socketMediaIds && Array.isArray(socketMediaIds) && socketMediaIds.length > 0) {
            const socketMediaId = socketMediaIds[0];
            const pendingMedia = chatMessages
              .filter(msg =>
                (msg.id.startsWith('temp-') || msg.status === 'PENDING') &&
                msg.isSent &&
                msg.senderId === currentUserId &&
                (msg.type === 'image' || msg.type === 'video' || msg.type === 'file' || msg.type === 'audio')
              )
              .sort((a, b) => a.timestamp - b.timestamp);
            pendingMessage = pendingMedia.find(msg =>
              msg.mediaIds?.length && msg.mediaIds[0] === socketMediaId
            ) ?? pendingMedia[0];
          }
          const socketMsgTypeUc = (socketMessage.message_type || socketMessage.type || '').toString().toUpperCase();
          if (!pendingMessage && socketMsgTypeUc === 'TRANSACTION') {
            const pendingTx = chatMessages.find(msg =>
              (msg.id.startsWith('temp-') || msg.status === 'PENDING') &&
              msg.type === 'transaction' &&
              msg.isSent &&
              msg.senderId === currentUserId &&
              (socketMessageContent ? msg.content === socketMessageContent : true)
            );
            pendingMessage = pendingTx ?? undefined;
          }
          if (!pendingMessage && isFromCurrentUser && messageId && !String(messageId).startsWith('temp-')) {
            const pendingFromCurrentUser = chatMessages
              .filter(msg =>
                (msg.id.startsWith('temp-') || msg.status === 'PENDING') &&
                msg.isSent &&
                msg.senderId === currentUserId
              )
              .sort((a, b) => b.timestamp - a.timestamp);
            pendingMessage = pendingFromCurrentUser[0] ?? null;
          }

          console.log('🔍 Looking for pending message:', {
            messageChatId,
            socketMessageContent,
            socketMessageId: messageId,
            foundPending: !!pendingMessage,
            pendingMessageId: pendingMessage?.id,
            allPendingMessages: chatMessages.filter(msg => msg.status === 'PENDING' || msg.id.startsWith('temp-')).map(m => ({ id: m.id, content: m.content }))
          });

          if (pendingMessage) {
            // Replace the pending message with the real message from socket
            const parseUTCTimestamp = (timestamp: string | number): number => {
              if (typeof timestamp === 'number') return timestamp;
              const date = new Date(timestamp);
              return isNaN(date.getTime()) ? Date.now() : date.getTime();
            };

            const socketAttachments = socketMessage.attachments && Array.isArray(socketMessage.attachments) ? socketMessage.attachments : [];
            const firstAttachment = socketAttachments[0];
            const serverMediaUrl =
              firstAttachment && (firstAttachment.type === 'IMAGE' || firstAttachment.type === 'VIDEO' || (firstAttachment.type || '').toUpperCase() === 'IMAGE' || (firstAttachment.type || '').toUpperCase() === 'VIDEO')
                ? firstAttachment.url
                : (socketMessage.media_url || (socketMessage.media_ids?.[0] ? `media/${socketMessage.media_ids[0]}` : undefined));
            const serverMediaType = (socketMessage.message_type || socketMessage.type || pendingMessage.type || 'image').toLowerCase();
            const mediaAttachmentsFromSocket = socketAttachments.filter((a: any) => {
              const t = (a.type || '').toUpperCase();
              return t === 'IMAGE' || t === 'VIDEO';
            });
            const mediaItemsForUpdate =
              pendingMessage.mediaItems && pendingMessage.mediaItems.length > 0
                ? (pendingMessage.mediaItems ?? []).map((item, i) => {
                  const socketAtt = mediaAttachmentsFromSocket[i];
                  const socketUrl = socketAtt?.url ?? '';
                  const existingUrl = item.url || '';
                  const keepLocal = isLocalMediaUri(existingUrl);
                  const blurhash = socketAtt?.metadata?.blurhash && String(socketAtt.metadata.blurhash).trim() ? String(socketAtt.metadata.blurhash).trim() : (item as any).blurhash;
                  return {
                    ...item,
                    id: i === 0 ? socketMessage.id : (socketAtt?.id ?? item.id),
                    url: keepLocal ? existingUrl : (socketUrl || existingUrl),
                    ...(socketAtt?.width != null && socketAtt?.height != null && { width: socketAtt.width, height: socketAtt.height }),
                    ...(blurhash != null && { blurhash }),
                  };
                })
                : mediaAttachmentsFromSocket.length > 0
                  ? mediaAttachmentsFromSocket.map((a: any, i: number) => {
                    const blurhash = a.metadata?.blurhash && String(a.metadata.blurhash).trim() ? String(a.metadata.blurhash).trim() : undefined;
                    return {
                      id: i === 0 ? socketMessage.id : a.id,
                      url: a.url ?? '',
                      type: ((a.type || '').toUpperCase() === 'VIDEO' ? 'video' : 'image') as 'image' | 'video',
                      thumbnailUrl: (a.type || '').toUpperCase() === 'VIDEO' ? (a.thumbnail_url ?? (a as any).thumbnail ?? a.metadata?.thumbnail_uri) : undefined,
                      duration: a.duration_seconds,
                      ...(a.width != null && a.height != null && { width: a.width, height: a.height }),
                      ...(blurhash != null && { blurhash }),
                    };
                  })
                  : (serverMediaUrl ? [{ id: socketMessage.id, url: serverMediaUrl, type: (serverMediaType === 'video' ? 'video' : 'image') as 'image' | 'video' }] : []);
            const fileUrlFromSocket = firstAttachment ? firstAttachment.url : socketMessage.file_url ?? (serverMediaType === 'file' ? serverMediaUrl : undefined);
            const hasDirectFileUrl = fileUrlFromSocket && (fileUrlFromSocket.startsWith('http') || fileUrlFromSocket.startsWith('https'));
            const fileUrlToUse = serverMediaType === 'file'
              ? (hasDirectFileUrl ? fileUrlFromSocket : (pendingMessage.fileUrl ?? fileUrlFromSocket))
              : (fileUrlFromSocket ?? pendingMessage.fileUrl);
            const fileNameFromSocket = socketMessage.file_name ?? (fileUrlToUse ? fileUrlToUse.split('/').pop() ?? undefined : undefined) ?? pendingMessage.fileName;
            const rawFileSize = socketMessage.file_size ?? firstAttachment?.size_bytes ?? pendingMessage.fileSize;
            const fileSizeFromSocket = typeof rawFileSize === 'string' ? Number(rawFileSize) : rawFileSize;
            const resolvedType = (serverMediaType === 'transaction' ? 'transaction' : serverMediaType) as ReduxMessage['type'];
            const mergedMetadata = { ...pendingMessage.metadata, ...socketMessage.metadata };
            if ((socketMessage as any).transaction) {
              mergedMetadata.transaction = (socketMessage as any).transaction;
            }
            const updatedMessage: ReduxMessage = {
              ...pendingMessage,
              id: socketMessage.id,
              type: resolvedType,
              status: messageStatus as 'SENT' | 'DELIVERED' | 'READ',
              timestamp: parseUTCTimestamp(socketMessage.created_at || socketMessage.timestamp),
              isRead: messageStatus === 'READ',
              isEdited: socketMessage.is_edited || false,
              isDeleted: socketMessage.is_deleted || false,
              mediaIds: socketMessage.media_ids || [],
              mediaUrl: pendingMessage.mediaUrl ?? serverMediaUrl,
              mediaItems: mediaItemsForUpdate.length > 0 ? mediaItemsForUpdate : (pendingMessage.mediaItems ?? []),
              fileUrl: pendingMessage.fileUrl ?? fileUrlToUse,
              fileName: pendingMessage.fileName,
              fileSize: fileSizeFromSocket ?? pendingMessage.fileSize,
              metadata: Object.keys(mergedMetadata).length ? mergedMetadata : undefined,
              attachments: socketMessage.attachments || pendingMessage.attachments,
              replyTo: socketMessage.reply_to,
              senderName: socketMessage.sender_username || socketMessage.sender_name || pendingMessage.senderName,
              senderAvatar: socketMessage.sender_avatar || pendingMessage.senderAvatar,
            };

            // Remove the old pending message and add the updated one
            removeMessage(messageChatId, pendingMessage.id);
            addMessage(updatedMessage);

            // Update chat's last message status
            const chatForUpdate = getChat(messageChatId);
            if (chatForUpdate && chatForUpdate.lastMessageId === pendingMessage.id) {
              updateChat(messageChatId, {
                lastMessageId: socketMessage.id,
                lastMessageStatus: messageStatus as 'SENT' | 'DELIVERED' | 'READ'
              });
            }

            console.log('✅ Replaced pending message with real message from socket:', socketMessage.id, 'status:', messageStatus);
          } else {
            const socketMessage = (event as any).message;
            const existingById = chatMessages.find(m => m.id === messageId);
            if (existingById) {
              updateMessage(messageChatId, messageId, {
                status: messageStatus as 'SENT' | 'DELIVERED' | 'READ',
                isRead: messageStatus === 'READ',
                mediaIds: socketMessage.media_ids || existingById.mediaIds,
              });
              return;
            }
            const parseUTCTimestamp = (timestamp: string | number): number => {
              if (typeof timestamp === 'number') return timestamp;
              const date = new Date(timestamp);
              return isNaN(date.getTime()) ? Date.now() : date.getTime();
            };

            const firstAtt = socketMessage.attachments?.[0];
            const rawMsgTypeUc = (socketMessage.message_type || socketMessage.type || 'text').toString().toUpperCase();
            const msgType: ReduxMessage['type'] = rawMsgTypeUc === 'TRANSACTION'
              ? 'transaction'
              : ((socketMessage.message_type || socketMessage.type || 'text') as 'text' | 'image' | 'video' | 'file' | 'link' | 'forwarded' | 'audio');
            const socketMediaIdsForNew = socketMessage.media_ids;
            const matchingPending = socketMediaIdsForNew?.length
              ? chatMessages.find(msg =>
                (msg.id.startsWith('temp-') || msg.status === 'PENDING') &&
                msg.isSent &&
                msg.senderId === currentUserId &&
                msg.mediaIds?.[0] === socketMediaIdsForNew[0]
              )
              : null;
            const fileUrlForNew = (firstAtt ? firstAtt.url : undefined) ?? socketMessage.file_url ?? (msgType === 'file' && socketMessage.media_ids?.[0] ? `media/${socketMessage.media_ids[0]}` : undefined);
            const hasDirectUrl = fileUrlForNew && (fileUrlForNew.startsWith('http') || fileUrlForNew.startsWith('https'));
            const fileUrlResolved = msgType === 'file' && matchingPending?.fileUrl && !hasDirectUrl
              ? matchingPending.fileUrl
              : fileUrlForNew;
            const fileNameForNew = socketMessage.file_name ?? (fileUrlResolved ? fileUrlResolved.split('/').pop() ?? undefined : undefined) ?? matchingPending?.fileName;
            const fileSizeForNew = socketMessage.file_size ?? firstAtt?.size_bytes ?? matchingPending?.fileSize;
            if (matchingPending) {
              removeMessage(messageChatId, matchingPending.id);
            }
            const socketAttachmentsNew = socketMessage.attachments && Array.isArray(socketMessage.attachments) ? socketMessage.attachments : [];
            const mediaAttachmentsNew = socketAttachmentsNew.filter((a: any) => ((a.type || '').toUpperCase() === 'IMAGE' || (a.type || '').toUpperCase() === 'VIDEO'));
            const mediaItemsNew =
              mediaAttachmentsNew.length > 0
                ? mediaAttachmentsNew.map((a: any, idx: number) => {
                  const blurhash = a.metadata?.blurhash && String(a.metadata.blurhash).trim() ? String(a.metadata.blurhash).trim() : undefined;
                  return {
                    id: a.id || `${socketMessage.id}-${idx}`,
                    url: a.viewable_url ?? a.url ?? '',
                    type: ((a.type || '').toUpperCase() === 'VIDEO' ? 'video' : 'image') as 'image' | 'video',
                    thumbnailUrl: (a.type || '').toUpperCase() === 'VIDEO' ? (a.thumbnail_url ?? (a as any).thumbnail ?? a.metadata?.thumbnail_uri) : undefined,
                    duration: a.duration_seconds,
                    ...(blurhash != null && { blurhash }),
                  };
                })
                : undefined;
            const mediaUrlNew =
              mediaItemsNew?.length
                ? (mediaItemsNew[0]?.url || (socketMessage.media_ids?.[0] ? `media/${socketMessage.media_ids[0]}` : undefined))
                : (socketMessage.media_ids?.[0] ? `media/${socketMessage.media_ids[0]}` : undefined);
            const reduxMessage: ReduxMessage = {
              id: socketMessage.id,
              chatId: messageChatId,
              senderId: socketMessage.sender_id || socketMessage.sender_user_id,
              senderName: socketMessage.sender_username || socketMessage.sender_name || 'Unknown',
              senderAvatar: socketMessage.sender_avatar,
              content: socketMessage.content || '',
              type: msgType,
              timestamp: parseUTCTimestamp(socketMessage.created_at || socketMessage.timestamp),
              isRead: messageStatus === 'READ',
              isSent: true,
              isEdited: socketMessage.is_edited || false,
              isDeleted: socketMessage.is_deleted || false,
              status: messageStatus as 'SENT' | 'DELIVERED' | 'READ',
              mediaIds: socketMessage.media_ids || [],
              mediaUrl: mediaUrlNew,
              mediaItems: mediaItemsNew,
              fileUrl: fileUrlResolved,
              fileName: fileNameForNew,
              fileSize: fileSizeForNew != null ? Number(fileSizeForNew) : undefined,
              metadata: rawMsgTypeUc === 'TRANSACTION'
                ? { ...matchingPending?.metadata, ...socketMessage.metadata, transaction: (socketMessage as any).transaction || (socketMessage.metadata as any)?.transaction }
                : (matchingPending?.metadata || socketMessage.metadata || (msgType === 'audio' && firstAtt?.duration ? { duration: firstAtt.duration } : undefined)),
              attachments: socketMessage.attachments, // Preserve attachments from socket
              replyTo: socketMessage.reply_to,
              reactions: [],
              isPinnedForMe: false,
              isPinnedForEveryone: false,
              pinnedAt: null,
              readReceipts: [],
            };

            addMessage(reduxMessage);
            console.log('✅ Added message from socket:', messageId, 'status:', messageStatus);

            const chat = getChat(messageChatId);
            if (chat) {
              updateChat(messageChatId, {
                lastMessage: reduxMessage.content,
                lastMessageId: reduxMessage.id,
                lastMessageTime: reduxMessage.timestamp,
                lastMessageStatus: messageStatus as 'SENT' | 'DELIVERED' | 'READ',
                updatedAt: reduxMessage.timestamp
              });
            }
          }
        }
      }
    });

    // Listen for message_edited events to update message content
    const unsubscribeEdited = subscribeToWebSocket('message_edited', (event) => {
      if (event.type === 'message_edited') {
        const editedEvent = event as {
          type: 'message_edited';
          message_id: string;
          message: {
            id: string;
            chat_group_id: string;
            content: string;
            is_edited: boolean;
            updated_at: string;
          }
        };

        const messageChatId = editedEvent.message.chat_group_id;
        const messageId = editedEvent.message.id;

        // Only update if the edited message belongs to the current chat
        if (messageChatId === chatId) {
          updateMessage(messageChatId, messageId, {
            content: editedEvent.message.content,
            isEdited: editedEvent.message.is_edited
          });
        }
      }
    });
    const unsubscribeSlowModeUpdated = subscribeToWebSocket('slow_mode_updated', (event) => {
      if (event.type === 'slow_mode_updated') {
        const slowModeEvent = event as {
          type: 'slow_mode_updated';
          group_id: string;
          enabled: boolean;
          seconds: number;
        };
        dispatch(updateGroupPermissions({
          groupId: slowModeEvent.group_id,
          slow_mode: { enabled: slowModeEvent.enabled, seconds: slowModeEvent.seconds },
        }));
      }
    });

    const unsubscribeReactionsUpdated = subscribeToWebSocket('reactions_updated', (event) => {
      if (event.type === 'reactions_updated') {
        const reactionsEvent = event as {
          type: 'reactions_updated';
          group_id: string;
          reactions_enabled: boolean;
          reactions_mode: 'ALL' | 'SOME' | 'NONE';
        };
        dispatch(updateGroupPermissions({
          groupId: reactionsEvent.group_id,
          reactions: { enabled: reactionsEvent.reactions_enabled, mode: reactionsEvent.reactions_mode },
        }));
      }
    });

    const unsubscribePermissionsUpdated = subscribeToWebSocket('permissions_updated', (event) => {
      if (event.type === 'permissions_updated') {
        dispatch(updateGroupPermissions({
          groupId: event.group_id,
          permissions: event.permissions,
          replacePermissions: true,
        }));
      }
    })


    const unsubscribeDeleted = subscribeToWebSocket('message_deleted', (event) => {
      if (event.type === 'message_deleted') {
        const deletedEvent = event as {
          type: 'message_deleted';
          message_id: string;
          group_id: string;
          delete_type?: string; // 'soft_delete' or 'delete_for_me'
        };

        if (deletedEvent.group_id === chatId) {
          // Check if message exists
          const reduxMessages = getChatMessages(chatId);
          const message = reduxMessages.find(msg => msg.id === deletedEvent.message_id);

          if (message) {
            // Check if this is the last message
            const chat = getChat(chatId);
            const isLastMessage = chat?.lastMessageId === deletedEvent.message_id;
            const isDeletedByCurrentUser = message.senderId === currentUserId;

            // If it's a soft_delete (deleted for everyone), mark as deleted instead of removing
            if (deletedEvent.delete_type === 'soft_delete' || deletedEvent.delete_type === undefined) {
              console.log('🗑️ [WebSocket] Soft delete - marking message as deleted');
              updateMessage(chatId, deletedEvent.message_id, {
                isDeleted: true,
                content: '', // Clear the content
                mediaItems: [], // Clear media items
                mediaUrl: undefined, // Clear media URL
                fileUrl: undefined, // Clear file URL
              });

              if (isLastMessage) {
                const deletedMessageText = isDeletedByCurrentUser
                  ? "You deleted this message."
                  : "This message was deleted.";

                updateChat(chatId, {
                  lastMessage: deletedMessageText,
                  lastMessageId: deletedEvent.message_id,
                  lastMessageTime: message.timestamp,
                  lastMessageSenderId: message.senderId,
                  lastSender: isDeletedByCurrentUser ? 'You' : message.senderName,
                  lastMessageStatus: isDeletedByCurrentUser ? message.status : undefined
                });
              }
            } else {
              // For delete_for_me, remove the message
              console.log('🗑️ [WebSocket] Delete for me - removing message from list');
              removeMessage(chatId, deletedEvent.message_id);

              if (isLastMessage) {
                const remainingMessages = reduxMessages.filter(msg => msg.id !== deletedEvent.message_id);
                if (remainingMessages.length > 0) {
                  const newLastMessage = remainingMessages[remainingMessages.length - 1];

                  // Get appropriate last message text based on message type
                  let lastMessageText = newLastMessage.content || '';
                  if (!lastMessageText) {
                    // For media messages without caption, show type
                    if (newLastMessage.type === 'image') {
                      lastMessageText = '📷 Photo';
                    } else if (newLastMessage.type === 'video') {
                      lastMessageText = '🎥 Video';
                    } else if (newLastMessage.type === 'file') {
                      lastMessageText = '📎 File';
                    } else if (newLastMessage.type === 'audio') {
                      lastMessageText = '🎵 Audio';
                    }
                  }

                  updateChat(chatId, {
                    lastMessage: lastMessageText,
                    lastMessageId: newLastMessage.id,
                    lastMessageTime: newLastMessage.timestamp,
                    lastMessageSenderId: newLastMessage.senderId,
                    lastSender: newLastMessage.senderId === currentUserId ? 'You' : newLastMessage.senderName,
                    lastMessageStatus: newLastMessage.senderId === currentUserId ? newLastMessage.status : undefined
                  });
                } else {
                  updateChat(chatId, {
                    lastMessage: '',
                    lastMessageId: undefined,
                    lastMessageTime: undefined,
                    lastMessageSenderId: undefined,
                    lastSender: undefined,
                    lastMessageStatus: undefined
                  });
                }
              }
            }
          }
        }
      }
    });

    // Listen for message_pinned events to update message pinned status
    const unsubscribeMessagePinned = subscribeToWebSocket('message_pinned', (event) => {
      if (event.type === 'message_pinned') {
        const pinnedEvent = event as {
          type: 'message_pinned';
          message_id: string;
          group_id: string;
          pin_type: 'for_me' | 'for_everyone';
          user_id: string;
          pinned_at: string;
        };

        // Only process if the pinned message belongs to the current chat
        if (pinnedEvent.group_id === chatId) {
          console.log('📌 Message pinned event received:', {
            messageId: pinnedEvent.message_id,
            pinType: pinnedEvent.pin_type,
            userId: pinnedEvent.user_id
          });

          // Update message pinned status based on pin_type
          if (pinnedEvent.pin_type === 'for_everyone') {
            // Pinned for everyone - update isPinnedForEveryone
            updateMessage(chatId, pinnedEvent.message_id, {
              isPinnedForEveryone: true,
              pinnedAt: pinnedEvent.pinned_at
            });
            console.log('✅ Message pinned for everyone:', pinnedEvent.message_id);
          } else if (pinnedEvent.pin_type === 'for_me' && pinnedEvent.user_id === currentUserIdRef.current) {
            // Pinned for current user only
            updateMessage(chatId, pinnedEvent.message_id, {
              isPinnedForMe: true,
              pinnedAt: pinnedEvent.pinned_at
            });
            console.log('✅ Message pinned for me:', pinnedEvent.message_id);
          }
        }
      }
    });

    // Listen for message_unpinned events to update message pinned status
    const unsubscribeMessageUnpinned = subscribeToWebSocket('message_unpinned', (event) => {
      if (event.type === 'message_unpinned') {
        const unpinnedEvent = event as {
          type: 'message_unpinned';
          message_id: string;
          group_id: string;
          pin_type: 'for_me' | 'for_everyone';
          user_id: string;
          unpinned_at: string;
        };

        // Only process if the unpinned message belongs to the current chat
        if (unpinnedEvent.group_id === chatId) {
          console.log('📌 Message unpinned event received:', {
            messageId: unpinnedEvent.message_id,
            pinType: unpinnedEvent.pin_type,
            userId: unpinnedEvent.user_id
          });

          // Update message pinned status based on pin_type
          if (unpinnedEvent.pin_type === 'for_everyone') {
            // Unpinned for everyone - update isPinnedForEveryone
            updateMessage(chatId, unpinnedEvent.message_id, {
              isPinnedForEveryone: false,
              pinnedAt: null
            });
            console.log('✅ Message unpinned for everyone:', unpinnedEvent.message_id);
          } else if (unpinnedEvent.pin_type === 'for_me' && unpinnedEvent.user_id === currentUserIdRef.current) {
            // Unpinned for current user only
            updateMessage(chatId, unpinnedEvent.message_id, {
              isPinnedForMe: false,
              pinnedAt: null
            });
            console.log('✅ Message unpinned for me:', unpinnedEvent.message_id);
          }
        }
      }
    });

    const unsubscribeTyping = subscribeToWebSocket('typing', (event) => {
      if (event.type === 'typing') {
        const typingEvent = event as {
          type: 'typing';
          group_id: string;
          user_id: string;
          username: string;
          avatar?: string;
          is_typing: boolean;
        };

        // Only handle typing indicators for the current chat and not from current user
        if (typingEvent.group_id === chatId && typingEvent.user_id !== currentUserIdRef.current) {
          if (typingEvent.is_typing) {
            setTypingStatus({
              chatId: chatId,
              userId: typingEvent.user_id,
              userName: (typingEvent as any).name || typingEvent.username,
              userAvatar: typingEvent.avatar,
              isTyping: true
            });
          } else {
            clearTypingStatus(chatId);
          }
        }
      }
    });

    // Listen for reaction_added events
    const unsubscribeReactionAdded = subscribeToWebSocket('reaction_added', async (event) => {
      if (event.type === 'reaction_added') {
        const reactionEvent = event as ReactionAddedEvent;

        // Check if this reaction is for a message in the current chat
        const reduxMessages = getChatMessages(chatId);
        const message = reduxMessages.find(msg => msg.id === reactionEvent.message_id);

        // Only process if message exists in current chat
        if (message && message.chatId === chatId) {
          // Deep clone current reactions to avoid mutating frozen Redux state
          let filteredReactions = (message.reactions || []).map(r => ({
            ...r,
            users: (r.users || []).map((u: any) =>
              typeof u === 'string' ? { user_id: u, username: 'User' } : { ...u }
            )
          }));

          // First, remove any existing reaction from this user (ensuring one reaction per user)
          filteredReactions = filteredReactions.map(reaction => ({
            ...reaction,
            users: reaction.users.filter((u: any) => u.user_id !== reactionEvent.user_id),
            count: 0
          })).map(r => ({ ...r, count: r.users.length }));

          filteredReactions = filteredReactions.filter(r => r.count > 0);

          const existingGroupIndex = filteredReactions.findIndex(r => r.reaction_value === reactionEvent.reaction_value);

          if (existingGroupIndex !== -1) {
            filteredReactions[existingGroupIndex] = {
              ...filteredReactions[existingGroupIndex],
              users: [
                ...filteredReactions[existingGroupIndex].users,
                {
                  user_id: reactionEvent.user_id,
                  username: (reactionEvent as any).name || reactionEvent.username || 'User',
                  avatar: reactionEvent.userImage
                }
              ],
              count: filteredReactions[existingGroupIndex].users.length + 1
            };
          } else {
            filteredReactions = [
              ...filteredReactions,
              {
                reaction_value: reactionEvent.reaction_value,
                count: 1,
                users: [{
                  user_id: reactionEvent.user_id,
                  username: (reactionEvent as any).name || reactionEvent.username || 'User',
                  avatar: reactionEvent.userImage
                }]
              }
            ];
          }

          updateMessage(chatId, reactionEvent.message_id, {
            reactions: filteredReactions
          });
          console.log('✅ Reaction added via WebSocket (messages):', reactionEvent.reaction_value, 'by', (reactionEvent as any).name);
        }
      }
    });

    // Listen for reaction_removed events - update reactions in real-time
    const unsubscribeReactionRemoved = subscribeToWebSocket('reaction_removed', async (event) => {
      if (event.type === 'reaction_removed') {
        const reactionEvent = event as ReactionRemovedEvent;

        // Check if this reaction is for a message in the current chat
        const reduxMessages = getChatMessages(chatId);
        const message = reduxMessages.find(msg => msg.id === reactionEvent.message_id);

        // Only process if message exists in current chat
        if (message && message.chatId === chatId) {
          // Deep clone current reactions to avoid mutating frozen Redux state
          let filteredReactions = (message.reactions || []).map(r => ({
            ...r,
            users: (r.users || []).map((u: any) =>
              typeof u === 'string' ? { user_id: u, username: 'User' } : { ...u }
            )
          }));

          // Find the reaction group and remove user
          filteredReactions = filteredReactions.map(r => {
            if (r.reaction_value === reactionEvent.reaction_value) {
              const newUsers = r.users.filter((u: any) => u.user_id !== reactionEvent.user_id);
              return { ...r, users: newUsers, count: newUsers.length };
            }
            return r;
          });

          filteredReactions = filteredReactions.filter(r => r.count > 0);

          updateMessage(chatId, reactionEvent.message_id, {
            reactions: filteredReactions
          });
          console.log('✅ Reaction removed via WebSocket (messages):', reactionEvent.reaction_value, 'by', reactionEvent.username);
        }
      }
    });

    const unsubscribePresenceResponse = subscribeToWebSocket('presence_response', (event) => {
      if (event.type === 'presence_response') {
        const presenceEvent = event as PresenceResponseEvent;
        const presenceArray = presenceEvent.presence || (event as any).presences || (event as any).data || [];

        if (!isGroupChat && userId && presenceArray.length > 0) {
          const userPresence = presenceArray.find((p: PresenceData) => p.user_id === userId);

          if (userPresence) {
            const hasStatusChanged = userPresence.status !== initialPresenceStatus;
            const hasLastSeenChanged = userPresence.last_seen !== initialLastSeen;

            if (hasStatusChanged || hasLastSeenChanged) {
              const presence: Presence = {
                user_id: userPresence.user_id,
                status: userPresence.status,
                last_seen: userPresence.last_seen,
                updated_at: userPresence.updated_at
              };
              setOtherUserPresence(presence);
            } else {
              console.log('ℹ️ Presence unchanged for user:', userId, 'status:', userPresence.status);
            }
          }
        }
      }
    });

    const unsubscribePresence = subscribeToWebSocket('get_presence', (event) => {
      if (event.type === 'get_presence') {
        const presenceArray = (event as any).presence || [];

        if (!isGroupChat && userId && presenceArray.length > 0) {
          const userPresence = presenceArray.find((p: PresenceData) => p.user_id === userId);

          if (userPresence) {
            setOtherUserPresence(prev => {
              if (prev?.status !== userPresence.status || prev?.last_seen !== userPresence.last_seen) {
                console.log('🔴 Real-time presence update for user:', userId, 'status:', userPresence.status);
                return {
                  user_id: userPresence.user_id,
                  status: userPresence.status,
                  last_seen: userPresence.last_seen,
                  updated_at: userPresence.updated_at
                };
              }
              return prev;
            });
          }
        }
      }
    });

    return () => {
      if (cleanup) cleanup();
      unsubscribeNewMessage();
      unsubscribeMessagePinned();
      unsubscribeMessageUnpinned();
      unsubscribeRead();
      unsubscribeDelivered();
      unsubscribeDeliveredAck();
      unsubscribeSent();
      unsubscribeEdited();
      unsubscribeDeleted();
      unsubscribeTyping();
      unsubscribeReactionAdded();
      unsubscribeReactionRemoved();
      unsubscribePresenceResponse();
      unsubscribePresence();
      unsubscribeSlowModeUpdated();
      unsubscribeReactionsUpdated();
      unsubscribePermissionsUpdated();
      // Stop typing indicator when leaving the chat
      if (chatId) {
        sendTypingIndicator(chatId, false, currentUserInfoRef.current);
      }
      // Clear typing status when leaving the chat
      clearTypingStatus(chatId);
      if (isGroupChat) {
        groupChatRef.current.unsubscribeFromGroup(chatId);
      }
    };
  }, [
    isSynced,
    chatId,
    isGroupChat,
    currentUserId,
    dispatch,
    subscribeToWebSocket,
    getChatMessages,
    getChat,
    updateMessage,
    updateChat,
    removeMessage,
    setTypingStatus,
    clearTypingStatus,
    sendTypingIndicator,
    initialPresenceStatus,
    initialLastSeen,
    userId
  ]);

  // Handle link preview from navigation
  useEffect(() => {
    if (linkPreview) {
      // Add link preview as a message
      const linkMessage: ReduxMessage = {
        id: `link-${Date.now()}`,
        chatId,
        senderId: 'system',
        senderName: 'System',
        content: linkPreview.url,
        type: 'link',
        timestamp: Date.now(),
        isRead: false,
        isSent: true,
        isEdited: false,
        linkPreview: {
          url: linkPreview.url,
          title: linkPreview.title,
          description: linkPreview.description,
          siteName: linkPreview.siteName,
          imageUrl: linkPreview.imageUrl || undefined
        }
      };
      addMessage(linkMessage);
    }
  }, [linkPreview, chatId, addMessage]);



  // Update pinnedMessages state when computedPinnedMessages changes
  useEffect(() => {
    setPinnedMessages(computedPinnedMessages);
    if (computedPinnedMessages.length > 0) {
      console.log('📌 Pinned messages updated:', computedPinnedMessages.length, computedPinnedMessages.map(m => ({
        id: m.id,
        content: m.content.substring(0, 30),
        isPinnedForEveryone: m.isPinnedForEveryone,
        isPinnedForMe: m.isPinnedForMe
      })));
    }
  }, [computedPinnedMessages]);



  // Auto-scroll to bottom when typing indicator appears (only if user is already near bottom)
  useEffect(() => {
    const isCurrentlyTyping = typingStatus[chatId]?.isTyping || false;
    const wasTyping = previousTypingStatusRef.current;

    // Only scroll if typing just started (transition from false to true)
    // AND user is near the bottom of the chat
    if (isCurrentlyTyping && !wasTyping && isNearBottomRef.current && listRef.current && messages.length > 0) {
      const timeoutId = setTimeout(() => {
        if (listRef.current) {
          try {
            // Scroll to the end to show the typing indicator in the footer
            listRef.current.scrollToEnd({ animated: true });
          } catch (error) {
            // Fallback to scrollToIndex if scrollToEnd fails
            try {
              listRef.current.scrollToIndex({
                index: Math.max(messages.length - 1, 0),
                animated: true,
                viewOffset: 0,
                viewPosition: 1
              });
            } catch (indexError) {
              // Final fallback to scrollToOffset
              try {
                listRef.current.scrollToOffset({ offset: 0, animated: true });
              } catch (endError) {
                console.log('Failed to scroll to show typing indicator:', endError);
              }
            }
          }
        }
      }, 150);

      previousTypingStatusRef.current = isCurrentlyTyping;
      return () => clearTimeout(timeoutId);
    }

    // Update the previous typing status
    previousTypingStatusRef.current = isCurrentlyTyping;
  }, [typingStatus[chatId]?.isTyping, chatId, messages.length]);



  const navigateToChatList = useCallback(() => {
    setSelectedChat(null);
    navigationRef.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: { screen: 'Chats' },
    });
  }, []);
  const handleOpenWalletPress = useCallback(() => {
    navigationRef.navigate('BottomTabs', {
      screen: 'WalletStack',
      params: { screen: 'Wallet' },
    });
  }, []);

  const handleBack = useCallback(() => {
    navigateToChatList();
  }, [navigateToChatList]);

  useFocusEffect(
    useCallback(() => {
      const onHardwareBack = () => {
        handleBack();
        return true;
      };
      if (Platform.OS === 'android') {
        const sub = BackHandler.addEventListener('hardwareBackPress', onHardwareBack);
        return () => sub.remove();
      }
    }, [handleBack])
  );

  const handleSearchChange = useCallback((text: string) => {
    setSearchText(text);
  }, []);

  const handleSearchFocus = useCallback(() => {
    setIsSearchFocused(true);
  }, []);

  const handleSearchCancel = useCallback(() => {
    setSearchText('');
    setIsSearchFocused(false);
  }, []);

  const handleSearchResultPress = useCallback((message: ReduxMessage) => {
    setHighlightedMessageId(message.id);
    scrollToMessageIdAfterSearchRef.current = message.id;

    setSearchText('');
    setIsSearchFocused(false);

    // Clear highlight after 2 seconds
    setTimeout(() => {
      setHighlightedMessageId(null);
    }, 2000);
  }, []);

  useEffect(() => {
    if (isSearchFocused || !scrollToMessageIdAfterSearchRef.current || !messages.length) return;

    const messageId = scrollToMessageIdAfterSearchRef.current;
    scrollToMessageIdAfterSearchRef.current = null;

    const messageIndex = messages.findIndex((msg) => 'id' in msg && msg.id === messageId);
    if (messageIndex === -1) return;

    const timeoutId = setTimeout(() => {
      try {
        listRef.current?.scrollToIndex({
          index: messageIndex,
          animated: true,
          viewOffset: 100,
        });
      } catch {
        requestAnimationFrame(() => {
          try {
            listRef.current?.scrollToIndex({
              index: messageIndex,
              animated: true,
              viewOffset: 100,
            });
          } catch (_) {
            // ignore
          }
        });
      }
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [isSearchFocused, messages]);

  async function handleSend(messageText: string, mentionedUserIds?: string[]) {
    if (editingMessage) return;

    if (!messageText.trim() || isSending) return;

    setIsSending(true);
    try {
      let currentChatId = chatId;

      // If no chatId exists, create the chat first (for direct chats only)
      if (!currentChatId && !isGroupChat && userId) {
        try {
          const newChat = await createGroup(
            userData?.name || 'New Chat',
            [userId],
            userData?.avatar || '',
            undefined,
            'DIRECT'
          );
          currentChatId = newChat.id;

          setLocalChatId(currentChatId);

          navigation.setParams({
            ...params,
            chatId: currentChatId
          });
        } catch (error) {
          console.error('❌ Failed to create chat:', error);
          setIsSending(false);
          return;
        }
      }

      if (!currentChatId) {
        console.error('❌ Cannot send message: no chatId available');
        setIsSending(false);
        return;
      }

      const replyToId = replyingToMessage?.id;


      const tempMessageId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const now = new Date().toISOString();
      const currentTimestamp = Date.now();

      const existingMessages = getChatMessages(currentChatId);
      const maxTimestamp = existingMessages.length > 0
        ? Math.max(...existingMessages.map(m => m.timestamp))
        : 0;


      const mostRecentTimestamp = Math.max(maxTimestamp + 100, currentTimestamp + 100);

      const pendingMessagePayload = {
        id: tempMessageId,
        chat_group_id: currentChatId,
        chatId: currentChatId,
        sender_id: currentUserId || '',
        sender_user_id: currentUserId || '',
        sender_username: user?.username || user?.name || 'You',
        sender_avatar: user?.avatar || user?.profile_image || user?.profile_photo,
        content: messageText,
        encrypted_content: null,
        encryption_metadata: null,
        message_type: 'TEXT',
        status: 'SENT',
        media_ids: null,
        reply_to: replyToId || null,
        created_at: now,
        updated_at: now,
        timestamp: mostRecentTimestamp
      };

      const flowInstance = isGroupChat ? (groupChat as any).flow : simpleChat.flow;

      if (!flowInstance?.convertToReduxMessage) {
        return;
      }

      const pendingMessage = flowInstance.convertToReduxMessage(pendingMessagePayload);

      if (pendingMessage.timestamp !== mostRecentTimestamp) {
        pendingMessage.timestamp = mostRecentTimestamp;
      }

      pendingMessage.status = 'PENDING';

      if (mentionedUserIds?.length && groupMembersForMention?.length) {
        pendingMessage.mentions = mentionedUserIds.map((uid) => {
          const m = groupMembersForMention.find((gm) => String(gm.user_id) === String(uid));
          return {
            user_id: uid,
            name: m?.name ?? undefined,
            username: m?.username ?? undefined,
            avatar: (m as { avatar?: string })?.avatar ?? undefined,
          };
        });
      }

      if (!pendingMessage.chatId || !pendingMessage.id) {
        return;
      }

      if (pendingMessage.chatId !== currentChatId) {
        pendingMessage.chatId = currentChatId;
      }
      if (isGroupChat) {
        await groupChat.sendMessageViaWebSocket(currentChatId, messageText, 'TEXT', undefined, replyToId, mentionedUserIds);
      } else {
        await simpleChat.sendMessageViaWebSocket(currentChatId, messageText, 'TEXT', undefined, replyToId);
      }

      addMessage(pendingMessage);
      const chat = getChat(currentChatId);
      if (chat) {
        updateChat(currentChatId, {
          lastMessage: messageText,
          lastMessageId: tempMessageId,
          lastMessageTime: pendingMessage.timestamp,
          lastMessageSenderId: currentUserId || '',
          lastMessageStatus: 'PENDING',
          updatedAt: pendingMessage.timestamp
        });
      }
      if (isGroupChat && currentChatId && groupPermissions?.slow_mode?.enabled && typeof groupPermissions.slow_mode.seconds === 'number') {
        setSlowModeCooldownEndByChat(prev => ({ ...prev, [currentChatId]: Date.now() + groupPermissions!.slow_mode!.seconds * 1000 }));
      }
      // Run after layout so FlashList has measured the new row (fixes reply bubble merging with message above)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          try {
            listRef.current?.scrollToEnd({ animated: true });
          } catch (error) {
            try {
              const messages = getChatMessages(currentChatId);
              if (messages.length > 0) {
                listRef.current?.scrollToIndex({
                  index: messages.length - 1,
                  animated: true
                });
              }
            } catch (fallbackError) {
              console.log('Scroll error:', fallbackError);
            }
          }
        });
      });


      setMessage('');
      setIsEmojiPickerVisible(false);
      setReplyingToMessage(null);

      sendTypingIndicator(currentChatId, false, currentUserInfo);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  }

  const handleAttachmentPress = () => {
    setIsEmojiPickerVisible(false);
    setGalleryVisible(true);
    if (bottomSheetRef.current) {
      bottomSheetRef.current.expand();
    }
  }

  /**
   * Convert MediaItem from media picker to LocalMediaItem for upload.
   * Derives type from mime: image, video, audio, or file (doc, pdf, etc.).
   */
  const convertMediaItemToLocal = (item: MediaItem): LocalMediaItem => {
    // Determine mime type
    let mimeType = item.type || '';
    if (!mimeType) {
      if (item.mediaType === 'photo') {
        mimeType = 'image/jpeg';
      } else if (item.mediaType === 'video') {
        mimeType = 'video/mp4';
      }
    }

    const fileName = item.fileName || `${item.mediaType}_${Date.now()}.${item.mediaType === 'photo' ? 'jpg' : 'mp4'}`;
    const type = mimeType.startsWith('image') ? 'image' : mimeType.startsWith('video') ? 'video' : mimeType.startsWith('audio/') ? 'audio' : 'file';

    const DEFAULT_WIDTH = 1080;
    const DEFAULT_HEIGHT = 1920;
    const width = (type === 'image' || type === 'video') && (!item.width || item.width <= 0) ? DEFAULT_WIDTH : item.width;
    const height = (type === 'image' || type === 'video') && (!item.height || item.height <= 0) ? DEFAULT_HEIGHT : item.height;

    return {
      uri: item.uri,
      type,
      mimeType,
      fileName,
      fileSize: item?.size || 0,
      width,
      height,
      duration: item.duration,
    };
  }
  /**
   * Convert MediaItem to LocalMediaItem with type always 'file'.
   * Used when the user selected from the Files tab so upload and message use FILE type.
   */
  const convertMediaItemToLocalAsFile = (item: MediaItem): LocalMediaItem => {
    let mimeType = item.type || '';
    if (!mimeType) {
      if (item.mediaType === 'photo') {
        mimeType = 'image/jpeg';
      } else if (item.mediaType === 'video') {
        mimeType = 'video/mp4';
      } else {
        mimeType = getMimeTypeFromFilename(item.fileName || '') || 'application/octet-stream';
      }
    }
    const fileName = item.fileName || `${item.mediaType ?? 'file'}_${Date.now()}.${item.mediaType === 'photo' ? 'jpg' : item.mediaType === 'video' ? 'mp4' : 'bin'}`;
    return {
      uri: item.uri,
      type: 'file',
      mimeType,
      fileName,
      fileSize: item.fileSize || 0,
      width: item.width,
      height: item.height,
      duration: item.duration,
    };
  }

  const handleGallerySelect = async (selectedItems: MediaItem[], caption?: string, mentionedUserIds?: string[]) => {
    if (selectedItems.length === 0 || !chatId) return;

    // Allow both photos and videos (up to 50MB)
    const allowedItems = selectedItems.filter(
      item => (item.mediaType === 'photo' && canSendPhotos) || (item.mediaType === 'video' && canSendVideos)
    );
    if (allowedItems.length === 0) return;


    setGalleryVisible(false);
    setIsSending(true);

    const tempId = `temp-${Date.now()}`;
    const existingMessages = getChatMessages(chatId);
    const maxTimestamp = existingMessages.length > 0
      ? Math.max(...existingMessages.map(m => m.timestamp))
      : 0;
    const mostRecentTimestamp = Math.max(maxTimestamp + 100, Date.now() + 100);
    let optimisticAdded = false;

    try {
      let localMediaItems: LocalMediaItem[] = allowedItems.map(item => convertMediaItemToLocal(item));

      // Log initial conversion
      console.log('📝 Initial converted items:', localMediaItems.map(item => ({
        fileName: item.fileName,
        fileSize: item.fileSize,
        mimeType: item.mimeType,
        type: item.type,
      })));

      for (let i = 0; i < localMediaItems.length; i++) {
        if (!localMediaItems[i].fileSize || localMediaItems[i].fileSize === 0) {
          try {
            const calculatedSize = await getFileSize(localMediaItems[i].uri);
            if (calculatedSize > 0) {
              localMediaItems[i].fileSize = calculatedSize;
              console.log(`📏 Calculated file size for ${localMediaItems[i].fileName}: ${formatFileSize(calculatedSize)}`);
            } else {
              localMediaItems[i].fileSize = 1024 * 1024;
              console.warn(`⚠️ Using fallback file size for ${localMediaItems[i].fileName}`);
            }

          } catch (error) {
            console.error('❌ Failed to get file size:', error);
            localMediaItems[i].fileSize = 1024 * 1024;
          }
        }
      }

      const MAX_IMAGE_SIZE_MB = 2;
      const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

      console.log('🔍 Checking image sizes...');
      for (const item of localMediaItems) {
        try {
          const isPhUri = item.uri?.startsWith('ph://');
          const fileSize = item.fileSize || (!isPhUri ? await getFileSize(item.uri) : 0);
          const sizeMB = fileSize / (1024 * 1024);
          console.log(`📊 Image ${item.fileName}: ${formatFileSize(fileSize)} (${sizeMB.toFixed(2)}MB)`);

          if (fileSize > MAX_IMAGE_SIZE_BYTES) {
            console.log(`⚠️ Image exceeds ${MAX_IMAGE_SIZE_MB}MB, will compress`);
          }
        } catch (error) {
          console.warn('Failed to check image size:', error);
        }
      }

      const initialMediaItems: Array<{ id: string; url: string; type: 'image' | 'video'; duration?: number; width?: number; height?: number }> = localMediaItems.map(
        (item, i) => ({
          id: `${tempId}-${i}`,
          url: item.uri,
          type: (item.type === 'video' ? 'video' : 'image'),
          ...(item.type === 'video' && item.duration != null && { duration: item.duration }),
          ...(item.width != null && item.width > 0 && { width: item.width }),
          ...(item.height != null && item.height > 0 && { height: item.height }),
        })
      );
      const mediaType = initialMediaItems[0]?.type ?? 'image';

      const optimisticMessage: ReduxMessage = {
        id: tempId,
        chatId,
        senderId: currentUserId!,
        senderName: currentUserInfo?.username ?? 'You',
        senderAvatar: currentUserInfo?.avatar,
        content: caption?.trim() ?? '',
        type: mediaType,
        timestamp: mostRecentTimestamp,
        isRead: false,
        isSent: true,
        isEdited: false,
        isDeleted: false,
        status: 'PENDING',
        uploadProgress: 0,
        mediaIds: [],
        mediaItems: initialMediaItems,
        replyTo: replyingToMessage?.id,
      };
      addMessage(optimisticMessage);
      optimisticAdded = true;
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 50);
      setIsSending(false);

      (async function runCompressionAndUpload() {
        try {
          let itemsForUpload = [...localMediaItems];

          // Step 2: Compress images (skip videos)
          try {
            const itemsNeedingCompression: LocalMediaItem[] = itemsForUpload.filter(item => item.type !== 'video');
            console.log('🗜️ [BG] Starting image compression...');
            if (itemsNeedingCompression.length > 0) {
              const itemsForCompression = itemsNeedingCompression.map(item => ({
                uri: item.uri,
                fileName: item.fileName || 'image.jpg',
                fileSize: item.fileSize || 0,
                type: item.mimeType || 'image/jpeg',
                width: item.width || 1080,
                height: item.height || 1920,
                duration: item.duration,
              }));


              const compressedResults = await compressionService.compressMultipleMedia(
                itemsForCompression,
                {
                  thresholdMB: MAX_IMAGE_SIZE_MB,
                  mediaType: 'photo',
                  forceCompression: false,
                  maxWidth: itemsForCompression[0].width || 1920,
                  maxHeight: itemsForCompression[0].height || 1920,
                  quality: 0.85,
                }
              );

              let compressedIndex = 0;
              itemsForUpload = itemsForUpload.map((item) => {
                if (item.type === 'video') return item;
                const compressed = compressedResults[compressedIndex++];
                return {
                  ...item,
                  uri: compressed.uri,
                  type: 'image' as const,
                  mimeType: compressed.type || 'image/jpeg',
                  fileName: compressed.fileName || item.fileName,
                  fileSize: compressed.compressedSize,
                  width: compressed.width || item.width,
                  height: compressed.height || item.height,
                };
              });
              console.log('✅ [BG] Image compression completed');
            }
          } catch (compressionError) {
            console.error('❌ [BG] Image compression failed, using originals:', compressionError);
          }

          // Step 3: Compress videos (max 2 MB)
          const MAX_VIDEO_SIZE_MB = 2;
          console.log('🗜️ [BG] Starting video compression...');
          try {
            const itemsNeedingVideoCompression = itemsForUpload.filter(item => item.type === 'video');
            if (itemsNeedingVideoCompression.length > 0) {
              const itemsForVideoCompression = itemsNeedingVideoCompression.map(item => ({
                uri: item.uri,
                fileName: item.fileName || 'video.mp4',
                fileSize: item.fileSize || 0,
                type: 'video/mp4',
                width: item.width || 1080,
                height: item.height || 1920,
                duration: item.duration,
              }));

              const compressedVideoResults = await compressionService.compressMultipleMedia(
                itemsForVideoCompression,
                {
                  thresholdMB: MAX_VIDEO_SIZE_MB,
                  mediaType: 'video',
                  forceCompression: false,
                  videoBitrate: 1500000,
                  maxWidth: itemsForVideoCompression[0].width || 1920,
                  maxHeight: itemsForVideoCompression[0].height || 1920,
                }
              );

              let compressedVideoIndex = 0;
              itemsForUpload = itemsForUpload.map((item) => {
                if (item.type !== 'video') return item;
                const compressed = compressedVideoResults[compressedVideoIndex++];
                return {
                  ...item,
                  uri: compressed.uri,
                  type: 'video' as const,
                  mimeType: 'video/mp4',
                  fileName: compressed.fileName || item.fileName,
                  fileSize: compressed.compressedSize,
                  width: compressed.width || item.width,
                  height: compressed.height || item.height,
                  duration: item.duration,
                };
              });
              console.log('✅ [BG] Video compression completed');
            }
          } catch (videoCompressionError) {
            console.error('❌ [BG] Video compression failed, using originals:', videoCompressionError);
          }

          const pendingUploads = await uploadMultipleMediaToS3(
            itemsForUpload,
            (progress) => {
              updateMessage(chatId, tempId, { uploadProgress: progress });
            },
            (index, data) => {
              const msg = getChatMessages(chatId).find(m => m.id === tempId);
              if (msg?.mediaItems && msg.mediaItems[index] !== undefined) {
                const next = [...msg.mediaItems];
                next[index] = { ...next[index], url: data.fileUrl };
                updateMessage(chatId, tempId, { mediaItems: next });
              }
            }
          );

          if (pendingUploads.length === 0) {
            console.error('❌ [handleGallerySelect] S3/upload failed: no pending uploads');
            showErrorToast('Failed to upload content');
            if (optimisticAdded) removeMessage(chatId, tempId);
            return;
          }

          const registerResults = await registerMultiplePendingMedia(pendingUploads);

          if (registerResults.length === 0) {
            console.error('❌ [handleGallerySelect] Failed to register media');
            showErrorToast('Failed to upload content');
            if (optimisticAdded) removeMessage(chatId, tempId);
            return;
          }

          const mediaIds = registerResults.map(result => result.mediaId);
          updateMessage(chatId, tempId, { mediaIds, uploadProgress: 1 });

          const firstItemType = itemsForUpload[0].type;
          const messageType = getMessageTypeFromMediaType(firstItemType);
          const content = caption?.trim() ?? '';
          if (isGroupChat) {
            await groupChat.sendMessageViaWebSocket(chatId, content, messageType, mediaIds, replyingToMessage?.id, mentionedUserIds);
          } else {
            await simpleChat.sendMessageViaWebSocket(chatId, content, messageType, mediaIds, replyingToMessage?.id);
          }

          if (replyingToMessage) {
            setReplyingToMessage(null);
            setReplyingToUserName(null);
          }

          console.log('✅ [handleGallerySelect] Media message sent successfully');
        } catch (error: any) {
          console.error('❌ [handleGallerySelect] Background upload error:', error);
          if (optimisticAdded) {
            removeMessage(chatId, tempId);
          }
          const errorMessage = error?.response?.data?.message || error?.message || 'Failed to send media. Please try again.';
          Alert.alert('Error', errorMessage);
        }
      })();
    } catch (error: any) {
      console.error('❌ [handleGallerySelect] Error sending media message:', error);
      if (optimisticAdded) {
        removeMessage(chatId, tempId);
      }
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to send media. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsSending(false);
    }
  }

  const handleFileSelect = async (selectedItems: MediaItem[], caption?: string, mentionedUserIds?: string[]) => {
    if (selectedItems.length === 0 || !chatId || !canSendFiles) return;

    setGalleryVisible(false);
    setIsSending(true);

    const captionContent = caption?.trim() ?? '';
    const isRemote = (uri: string) => uri.startsWith('http://') || uri.startsWith('https://');
    const resendItems = selectedItems.filter((item) => {
      const uri = item.uri || '';
      return isRemote(uri) && (item as MediaItem & { mediaId?: string }).mediaId;
    });
    const hasRemoteWithoutMediaId = selectedItems.some((item) => {
      const uri = item.uri || '';
      return isRemote(uri) && !(item as MediaItem & { mediaId?: string }).mediaId;
    });

    if (hasRemoteWithoutMediaId) {
      showErrorToast('Cannot re-send one or more files. Try selecting from device instead.');
      setIsSending(false);
      return;
    }

    if (resendItems.length === selectedItems.length && resendItems.length > 0) {
      try {
        const existingMessages = getChatMessages(chatId);
        const maxTimestamp = existingMessages.length > 0
          ? Math.max(...existingMessages.map(m => m.timestamp))
          : 0;
        const timestamps = resendItems.map((_, i) => Math.max(maxTimestamp + 100 + i, Date.now() + 100 + i));
        const tempIds = resendItems.map((_, i) => `temp-file-${Date.now()}-${i}`);
        const mediaIds = resendItems.map((item) => (item as MediaItem & { mediaId: string }).mediaId);
        const optimisticMessages: ReduxMessage[] = tempIds.map((tempId, i) => ({
          id: tempId,
          chatId,
          senderId: currentUserId!,
          senderName: currentUserInfo?.username ?? 'You',
          senderAvatar: currentUserInfo?.avatar,
          content: i === 0 ? captionContent : '',
          type: 'file',
          timestamp: timestamps[i],
          isRead: false,
          isSent: true,
          isEdited: false,
          isDeleted: false,
          status: 'PENDING',
          uploadProgress: 1,
          mediaIds: [mediaIds[i]],
          fileName: resendItems[i].fileName,
          fileSize: resendItems[i].fileSize,
          fileUrl: resendItems[i].uri,
          replyTo: i === 0 ? replyingToMessage?.id : undefined,
        }));
        optimisticMessages.forEach(m => addMessage(m));
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
        for (let i = 0; i < tempIds.length; i++) {
          const content = i === 0 ? captionContent : '';
          if (isGroupChat) {
            await groupChat.sendMessageViaWebSocket(chatId, content, 'FILE', [mediaIds[i]], i === 0 ? replyingToMessage?.id : undefined, i === 0 ? mentionedUserIds : undefined);
          } else {
            await simpleChat.sendMessageViaWebSocket(chatId, content, 'FILE', [mediaIds[i]], i === 0 ? replyingToMessage?.id : undefined);
          }
        }
        if (replyingToMessage) {
          setReplyingToMessage(null);
          setReplyingToUserName(null);
        }
      } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        console.error('❌ [handleFileSelect] Error re-sending file by media ID:', error);
        const errorMessage = err?.response?.data?.message || err?.message || 'Failed to send file(s). Please try again.';
        showErrorToast(errorMessage);
      } finally {
        setIsSending(false);
      }
      return;
    }

    // Upload path: only local URIs (no download)
    const itemsWithLocalUri: MediaItem[] = selectedItems.map((item) => item);

    const existingMessages = getChatMessages(chatId);
    const maxTimestamp = existingMessages.length > 0
      ? Math.max(...existingMessages.map(m => m.timestamp))
      : 0;

    let localMediaItems: LocalMediaItem[] = itemsWithLocalUri.map(item => convertMediaItemToLocalAsFile(item));
    const tempIds = itemsWithLocalUri.map((_, i) => `temp-file-${Date.now()}-${i}`);
    const numFiles = localMediaItems.length;

    for (let i = 0; i < localMediaItems.length; i++) {
      if (!localMediaItems[i].fileSize || localMediaItems[i].fileSize === 0) {
        try {
          const isPhUri = localMediaItems[i].uri?.startsWith('ph://');
          if (!isPhUri) {
            const calculatedSize = await getFileSize(localMediaItems[i].uri);
            if (calculatedSize > 0) {
              localMediaItems[i].fileSize = calculatedSize;
            } else {
              localMediaItems[i].fileSize = 1024 * 1024;
            }
          } else {
            localMediaItems[i].fileSize = 2 * 1024 * 1024;
          }
        } catch {
          localMediaItems[i].fileSize = 1024 * 1024;
        }
      }
    }


    try {
      const timestamps = itemsWithLocalUri.map((_, i) => Math.max(maxTimestamp + 100 + i, Date.now() + 100 + i));
      const optimisticMessages: ReduxMessage[] = tempIds.map((tempId, i) => ({
        id: tempId,
        chatId,
        senderId: currentUserId!,
        senderName: currentUserInfo?.username ?? 'You',
        senderAvatar: currentUserInfo?.avatar,
        content: i === 0 ? captionContent : '',
        type: 'file',
        timestamp: timestamps[i],
        isRead: false,
        isSent: true,
        isEdited: false,
        isDeleted: false,
        status: 'PENDING',
        uploadProgress: 0,
        mediaIds: [],
        fileName: localMediaItems[i].fileName,
        fileSize: localMediaItems[i].fileSize,
        fileUrl: localMediaItems[i].uri,
        replyTo: i === 0 ? replyingToMessage?.id : undefined,
      }));
      optimisticMessages.forEach(m => addMessage(m));
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 50);

      console.log('optimisticMessages', optimisticMessages);

      console.log('localMediaItems', localMediaItems);

      const pendingUploads = await uploadMultipleMediaToS3(
        localMediaItems,
        (progress) => {
          tempIds.forEach((tempId, index) => {
            const itemProgress = numFiles > 0 ? (progress * (index + 1)) / numFiles : 0;
            updateMessage(chatId, tempId, { uploadProgress: Math.min(1, itemProgress) });
          });
        },
        (index, data) => {
          if (tempIds[index] != null) {
            // updateMessage(chatId, tempIds[index], { fileUrl: data.fileUrl });
          }
        }
      );

      if (pendingUploads.length === 0) {
        showErrorToast('Failed to upload file(s). Please try again.');
        tempIds.forEach(tempId => removeMessage(chatId, tempId));
        setIsSending(false);
        return;
      }

      const registerResults = await registerMultiplePendingMedia(pendingUploads);

      if (registerResults.length === 0) {
        showErrorToast('Failed to register file(s). Please try again.');
        tempIds.forEach(tempId => removeMessage(chatId, tempId));
        setIsSending(false);
        return;
      }

      const mediaIds = registerResults.map(r => r.mediaId);
      tempIds.forEach((tempId, i) => {
        updateMessage(chatId, tempId, {
          mediaIds: [mediaIds[i]],
          uploadProgress: 1,
          // Keep existing fileUrl (local URI) so sender bubble does not re-render; message_sent will preserve it
        });
      });

      for (let i = 0; i < tempIds.length; i++) {
        const content = i === 0 ? captionContent : '';
        if (isGroupChat) {
          await groupChat.sendMessageViaWebSocket(chatId, content, 'FILE', [mediaIds[i]], i === 0 ? replyingToMessage?.id : undefined, i === 0 ? mentionedUserIds : undefined);
        } else {
          await simpleChat.sendMessageViaWebSocket(chatId, content, 'FILE', [mediaIds[i]], i === 0 ? replyingToMessage?.id : undefined);
        }
      }

      if (replyingToMessage) {
        setReplyingToMessage(null);
        setReplyingToUserName(null);
      }

      dispatch(addRecentFilesToChat({
        chatId,
        files: registerResults.map((r, i) => {
          const mimeType = localMediaItems[i].mimeType ?? '';
          const type: 'image' | 'video' | 'file' =
            mimeType.startsWith('image/') ? 'image'
              : mimeType.startsWith('video/') ? 'video'
                : 'file';
          return {
            fileName: localMediaItems[i].fileName,
            fileSize: localMediaItems[i].fileSize,
            fileUrl: r.url ?? '',
            type,
            mimeType: mimeType || undefined,
            mediaId: mediaIds[i],
          };
        }),
      }));
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      console.error('❌ [handleFileSelect] Error sending file message:', error);
      tempIds.forEach(tempId => removeMessage(chatId, tempId));
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to send file(s). Please try again.';
      showErrorToast(errorMessage);
    } finally {
      setIsSending(false);
    }
  }

  const handleEmojiPress = () => {
    console.log('Emoji pressed');
  }

  const handleRecordingModeToggle = () => {
    setRecordingMode(prev => prev === 'audio' ? 'video' : 'audio');
  }

  const downloadAndCacheAudio = async (remoteUrl: string, messageId: string, retryCount = 0): Promise<string> => {
    const MAX_RETRIES = 2;

    try {
      const cachedPath = cachedAudioPaths.get(messageId) ?? getAudioPath(messageId);
      if (cachedPath) {
        const filePath = cachedPath.replace('file://', '');
        try {
          const exists = await RNFS.exists(filePath);
          if (exists) {
            if (!cachedAudioPaths.has(messageId)) {
              setCachedAudioPaths((prev) => {
                const next = new Map(prev);
                next.set(messageId, cachedPath);
                return next;
              });
            }
            console.log('✅ Using cached audio:', cachedPath);
            return cachedPath;
          }
        } catch (e) {
          console.warn('⚠️ Error checking cached file, will re-download');
        }
      }

      let fileExtension = 'm4a';
      try {
        const urlPath = new URL(remoteUrl).pathname;
        const ext = urlPath.split('.').pop()?.toLowerCase();
        if (ext && ['m4a', 'mp3', 'aac', 'wav', 'ogg', 'webm'].includes(ext)) {
          fileExtension = ext;
        }
      } catch (e) {
        // Invalid URL format, use default
      }

      const fileName = `audio_${messageId}.${fileExtension}`;
      const localPath = `${RNFS.CachesDirectoryPath}/${fileName}`;

      console.log('📱 Platform:', Platform.OS);
      console.log('📂 Cache directory:', RNFS.CachesDirectoryPath);

      try {
        const exists = await RNFS.exists(localPath);
        if (exists) {
          console.log('🗑️ Removing existing file:', localPath);
          await RNFS.unlink(localPath);
        }
      } catch (e) {
        console.warn('⚠️ Could not remove existing file:', e);
      }


      const downloadResult = await RNFS.downloadFile({
        fromUrl: remoteUrl,
        toFile: localPath,
        progressDivider: 10,
        begin: (res) => {
          console.log('📥 Download started, content length:', res.contentLength, 'bytes');
        },
        progress: (res) => {
          if (res.contentLength > 0) {
            const progress = res.bytesWritten / res.contentLength;
            const progressPercent = Math.round(progress * 100);
            if (progressPercent % 25 === 0) {
              console.log(`📥 Download progress: ${progressPercent}%`);
            }
          }
        }
      }).promise;

      console.log('📥 Download completed with status:', downloadResult.statusCode);

      if (downloadResult.statusCode === 200 || downloadResult.statusCode === 201) {
        // Wait a moment for file system to sync
        await new Promise(resolve => setTimeout(resolve, 100));

        const exists = await RNFS.exists(localPath);
        if (!exists) {
          throw new Error('File was not created after download');
        }

        const stat = await RNFS.stat(localPath);
        console.log('📥 File path:', localPath);
        const fileUri = Platform.OS === 'android' ? localPath : `file://${localPath}`;

        console.log('📥 Final file URI for player:', fileUri);

        setCachedAudioPaths(prev => {
          const next = new Map(prev);
          next.set(messageId, fileUri);
          if (next.size > 50) {
            const firstKey = next.keys().next().value;
            if (firstKey !== undefined) next.delete(firstKey);
          }
          return next;
        });
        setAudioPath(messageId, fileUri);
        console.log('✅ Audio downloaded and cached successfully:', fileUri, `(${stat.size} bytes)`);
        return fileUri;
      } else {
        throw new Error(`Download failed with HTTP status: ${downloadResult.statusCode}`);
      }
    } catch (error: any) {
      console.error(`❌ Error downloading audio (attempt ${retryCount + 1}/${MAX_RETRIES + 1}):`, error.message);

      const shouldRetry = retryCount < MAX_RETRIES &&
        !error.message?.includes('404') &&
        !error.message?.includes('403') &&
        !error.message?.includes('File was not created');

      if (shouldRetry) {
        console.log(`🔄 Retrying download in ${(retryCount + 1) * 1000}ms...`);
        await new Promise(resolve => setTimeout(resolve, (retryCount + 1) * 1000));
        return downloadAndCacheAudio(remoteUrl, messageId, retryCount + 1);
      }

      throw new Error(`Failed to download audio: ${error.message}`);
    }
  }

  useEffect(() => {
    const preDownloadAudioMessages = async () => {
      const chatMessages = getChatMessages(chatId);
      const audioMessages = chatMessages.filter((msg: ReduxMessage) => {
        const isAudio = msg.type === 'audio' || (msg.attachments && msg.attachments.length > 0 && msg.attachments[0].type === 'AUDIO');
        if (!isAudio) return false;

        const audioUrl = msg.fileUrl || (msg.attachments?.[0] as any)?.url;
        const isRemote = audioUrl && (audioUrl.startsWith('http://') || audioUrl.startsWith('https://'));
        const notCached = !cachedAudioPaths.has(msg.id);

        return isRemote && notCached;
      });

      const messagesToDownload = audioMessages.slice(-3);

      for (const msg of messagesToDownload) {
        const audioUrl = msg.fileUrl || (msg.attachments?.[0] as any)?.url;
        if (audioUrl) {
          try {
            console.log('📥 Pre-downloading audio in background:', msg.id);
            await downloadAndCacheAudio(audioUrl, msg.id);
            console.log('✅ Pre-downloaded audio:', msg.id);
          } catch (error) {
            console.log('⚠️ Failed to pre-download audio (will download on play):', msg.id);
          }
        }
      }
    };

    const timer = setTimeout(() => {
      preDownloadAudioMessages();
    }, 1000);

    return () => clearTimeout(timer);
  }, [getChatMessages(chatId).length, chatId, cachedAudioPaths]); // Re-run when new messages arrive

  // Stop player and clear refs when switching chat; hydrate audio paths from persistent cache for current chat
  useEffect(() => {
    setPlayingAudioMessageId(null);
    return () => {
      if (playingAudioMessageId) {
        const playerRef = audioPlayerRefs.current.get(playingAudioMessageId);
        if (playerRef) playerRef.stopPlayer().catch(() => { });
      }
      audioPlayerRefs.current.clear();
    };
  }, [chatId]);

  // Hydrate cachedAudioPaths from persistent storage for current chat's audio messages (so media survives app kill / chat switch)
  useEffect(() => {
    if (!chatId) return;
    const messages = getChatMessages(chatId);
    const audioMessageIds = messages
      .filter(
        (msg: ReduxMessage) =>
          msg.type === 'audio' || (msg.attachments?.length && (msg.attachments[0] as any)?.type === 'AUDIO')
      )
      .map((msg) => msg.id);
    if (audioMessageIds.length === 0) {
      setCachedAudioPaths(new Map());
      return;
    }
    const persisted = getAllAudioPaths();
    const hydrate = async () => {
      const next = new Map<string, string>();
      for (const id of audioMessageIds) {
        const path = persisted[id];
        if (!path) continue;
        const filePath = path.replace('file://', '');
        try {
          if (await RNFS.exists(filePath)) {
            const uri = Platform.OS === 'android' ? filePath : (path.startsWith('file://') ? path : `file://${filePath}`);
            next.set(id, uri);
          }
        } catch {
          // skip invalid path
        }
      }
      setCachedAudioPaths(next);
    };
    hydrate();
  }, [chatId, reduxMessagesOrder[chatId]?.length ?? 0]);

  // Cleanup on unmount (audio players in list; voice recording cleanup is in useVoiceRecording)
  useEffect(() => {
    return () => {
      if (playingAudioMessageId) {
        const playerRef = audioPlayerRefs.current.get(playingAudioMessageId);
        if (playerRef) {
          playerRef.stopPlayer().catch(() => { });
        }
      }
      audioPlayerRefs.current.clear();
    };
  }, []);

  const handleMicrophonePress = () => {
    setIsEmojiPickerVisible(false);
    handleRecordingModeToggle();
  }

  const handleEmojiSelect = (emoji: string) => {
    if (emoji.startsWith('https://')) {
      return;
    }
    setMessage(prev => prev + emoji);
  }

  const handleCloseEmojiPicker = () => {
    setIsEmojiPickerVisible(false);
  }

  const handleMessagePress = (msg: ReduxMessage, _event: any) => {
    if (isSelectionMode) {
      handleMessageSelect(msg.id);
      return;
    }
    if (!reactionsEnabled) return;
  }

  const handleMessageLongPress = (msg: ReduxMessage, _event: any) => {
    if (msg.isDeleted) {
      setIsSelectionMode(true);
      setSelectedMessageIds(new Set([msg.id]));
      setLongPressOverlayVisible(false);
      setContextMenuVisible(false);
      setSelectedMessage(null);
      return;
    }
    if (isSelectionMode) return;
    setSelectedMessage(msg);
    setLongPressOverlayVisible(true);
    setReactionBarVisible(false);
    setContextMenuVisible(false);
  }

  const handleAvatarPress = useCallback(
    (senderId: string) => {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: { id: senderId },
      });
    },
    [navigation]
  );

  const handleReplyPreviewPress = (replyToMessageId: string) => {
    if (!listRef.current || !messages || messages.length === 0) {
      return;
    }

    const messageIndex = messages.findIndex((item) => {
      if ('type' in item && item.type === 'date') {
        return false;
      }
      const msg = item as ReduxMessage;
      return 'id' in msg && msg.id === replyToMessageId;
    });

    if (messageIndex === -1) {
      console.warn('Replied message not found:', replyToMessageId);
      return;
    }

    try {
      listRef.current.scrollToIndex({
        index: messageIndex,
        animated: true,
        viewOffset: 0,
        viewPosition: 0.5 // Center the message in the viewport
      });

      // Highlight the message briefly
      const repliedMessage = messages[messageIndex] as ReduxMessage;
      if (repliedMessage && 'id' in repliedMessage) {
        setHighlightedMessageId(repliedMessage.id);
        // Clear highlight after 2 seconds
        setTimeout(() => {
          setHighlightedMessageId(null);
        }, 2000);
      }
    } catch (error) {
      console.warn('Failed to scroll to replied message:', error);
      try {
        const estimatedItemHeight = 80;
        const estimatedOffset = messageIndex * estimatedItemHeight;
        listRef.current.scrollToOffset({
          offset: estimatedOffset,
          animated: true
        });
      } catch (fallbackError) {
        console.warn('Fallback scroll also failed:', fallbackError);
      }
    }
  }

  const handleContextMenuClose = () => {
    setContextMenuVisible(false);
    setReactionBarVisible(false);
    setSelectedMessage(null);
    setContextMenuPosition(undefined);
    setReactionBarPosition(undefined);
  }

  /** Add heart reaction on double-tap (any message type). Does not require selectedMessage. */
  const handleDoubleTapReact = async (msg: ReduxMessage) => {
    if (!reactionsEnabled || !chatId || !currentUserId) return;
    const messageId = msg.id;
    const currentReactions = [...(msg.reactions || [])];

    const userExistingReaction = currentReactions.find(r => {
      const users = r.users;
      if (Array.isArray(users) && users.length > 0) {
        if (typeof users[0] === 'string') return users.includes(currentUserId);
        return users.some((u: any) => u.user_id === currentUserId);
      }
      return false;
    });
    const isSameEmoji = userExistingReaction && userExistingReaction.reaction_value === '❤️';
    const previousReactionValue = userExistingReaction?.reaction_value;

    let optimisticReactions = currentReactions.map(r => ({ ...r, users: [...r.users] }));
    optimisticReactions = optimisticReactions.map(r => ({
      ...r,
      users: r.users.filter((u: any) => (typeof u === 'string' ? u : u.user_id) !== currentUserId),
      count: 0,
    })).map(r => ({ ...r, count: r.users.length }));
    optimisticReactions = optimisticReactions.filter(r => r.count > 0);

    if (!isSameEmoji) {
      const existingGroup = optimisticReactions.find(r => r.reaction_value === '❤️');
      const userReactionData = {
        user_id: currentUserId,
        username: currentUserInfo?.username || 'You',
        avatar: currentUserInfo?.avatar,
      };
      if (existingGroup) {
        existingGroup.users.push(userReactionData);
        existingGroup.count = existingGroup.users.length;
      } else {
        optimisticReactions.push({ reaction_value: '❤️', count: 1, users: [userReactionData] });
      }
    }
    updateMessage(chatId, messageId, { reactions: optimisticReactions });

    try {
      if (isSameEmoji) {
        await removeReaction(chatId, messageId, '❤️');
      } else {
        if (previousReactionValue) await removeReaction(chatId, messageId, previousReactionValue);
        await addReaction(chatId, messageId, '❤️');
      }
    } catch (error) {
      console.log('❌ Failed to add heart reaction:', error);
      updateMessage(chatId, messageId, { reactions: currentReactions });
    }
  }

  const handleReactionSelect = async (emoji: string) => {
    if (!selectedMessage || !chatId || !currentUserId) return;

    // Store message info before closing modals
    const messageId = selectedMessage.id;
    const currentReactions = [...(selectedMessage.reactions || [])];

    // Find user's existing reaction
    const userExistingReaction = currentReactions.find(r => {
      const users = r.users;
      if (Array.isArray(users) && users.length > 0) {
        if (typeof users[0] === 'string') {
          return users.includes(currentUserId);
        } else {
          return users.some((u: any) => u.user_id === currentUserId);
        }
      }
      return false;
    });

    const isSameEmoji = userExistingReaction && userExistingReaction.reaction_value === emoji;
    const previousReactionValue = userExistingReaction?.reaction_value;

    // === OPTIMISTIC UPDATE - Update UI immediately ===
    let optimisticReactions = currentReactions.map(r => ({
      ...r,
      users: [...r.users]
    }));

    // First, remove user from any existing reaction (ensuring one reaction per user)
    optimisticReactions = optimisticReactions.map(r => ({
      ...r,
      users: r.users.filter((u: any) => {
        const uId = typeof u === 'string' ? u : u.user_id;
        return uId !== currentUserId;
      }),
      count: 0 // Will recalculate
    })).map(r => ({ ...r, count: r.users.length }));

    optimisticReactions = optimisticReactions.filter(r => r.count > 0);

    if (!isSameEmoji) {
      const existingGroup = optimisticReactions.find(r => r.reaction_value === emoji);
      const userReactionData = {
        user_id: currentUserId,
        username: currentUserInfo?.username || 'You',
        avatar: currentUserInfo?.avatar
      };

      if (existingGroup) {
        existingGroup.users.push(userReactionData);
        existingGroup.count = existingGroup.users.length;
      } else {
        optimisticReactions.push({
          reaction_value: emoji,
          count: 1,
          users: [userReactionData]
        });
      }
    }


    updateMessage(chatId, messageId, { reactions: optimisticReactions });

    setReactionBarVisible(false);
    setReactionBarPosition(undefined);
    setContextMenuVisible(false);
    setContextMenuPosition(undefined);
    setSelectedMessage(null);

    try {
      if (isSameEmoji) {
        await removeReaction(chatId, messageId, emoji);
      } else {
        if (previousReactionValue) {
          await removeReaction(chatId, messageId, previousReactionValue);
        }
        await addReaction(chatId, messageId, emoji);
      }
      console.log('✅ Reaction API call successful');
    } catch (error) {
      console.log('❌ Failed to toggle reaction:', error);
      updateMessage(chatId, messageId, { reactions: currentReactions });
      // Optionally show error toast to user
    }
  }

  const handleDeleteForMe = async (messageId: string) => {
    if (!messageId || !chatId || isDeleting) return;

    console.log('🗑️ Deleting message for me:', messageId);

    setIsDeleting(true);
    // Check if this is the last message before deleting
    const chat = getChat(chatId);
    const isLastMessage = chat?.lastMessageId === messageId;

    // Get the message being deleted for logging
    const messages = getChatMessages(chatId);
    const messageBeingDeleted = messages.find(msg => msg.id === messageId);
    console.log('🗑️ Message type being deleted:', messageBeingDeleted?.type);

    // Get the new last message BEFORE removing the current one
    let newLastMessageData = null;
    if (isLastMessage) {
      const currentMessages = getChatMessages(chatId);
      // Find the new last message (the one before the one being deleted)
      const newLastMessageIndex = currentMessages.findIndex(msg => msg.id === messageId) - 1;
      if (newLastMessageIndex >= 0) {
        newLastMessageData = currentMessages[newLastMessageIndex];
      }
    }

    // Immediately remove message from Redux state (optimistic update)
    removeMessage(chatId, messageId);
    console.log('✅ Message removed from Redux state');

    // If this was the last message, update the chat with the new last message
    if (isLastMessage) {
      if (newLastMessageData) {
        // Get appropriate last message text based on message type
        let lastMessageText = newLastMessageData.content || '';
        if (!lastMessageText) {
          // For media messages without caption, show type
          if (newLastMessageData.type === 'image') {
            lastMessageText = '📷 Photo';
          } else if (newLastMessageData.type === 'video') {
            lastMessageText = '🎥 Video';
          } else if (newLastMessageData.type === 'file') {
            lastMessageText = '📎 File';
          } else if (newLastMessageData.type === 'audio') {
            lastMessageText = '🎵 Audio';
          }
        }

        updateChat(chatId, {
          lastMessage: lastMessageText,
          lastMessageId: newLastMessageData.id,
          lastMessageTime: newLastMessageData.timestamp,
          lastMessageSenderId: newLastMessageData.senderId,
          lastSender: newLastMessageData.senderId === currentUserId ? 'You' : newLastMessageData.senderName,
          lastMessageStatus: newLastMessageData.senderId === currentUserId ? newLastMessageData.status : undefined
        });
      } else {
        // No messages left in the chat
        updateChat(chatId, {
          lastMessage: '',
          lastMessageId: undefined,
          lastMessageTime: undefined,
          lastMessageSenderId: undefined,
          lastSender: undefined,
          lastMessageStatus: undefined
        });
      }
    }

    setDeleteModalVisible(false);
    setContextMenuVisible(false);
    setSelectedMessage(null);
    setMessageToDelete(null);
    setIsDeleting(false);

    deleteMessage(chatId, messageId, 'delete_for_me').catch((error) => {
      console.log('Failed to delete message for me (background):', error);
    });
  }

  const handleDeleteForEveryone = async (messageId: string) => {
    if (!messageId || !chatId || isDeleting) return;

    console.log('🗑️ Deleting message for everyone:', messageId);

    setIsDeleting(true);
    // Check if this is the last message before deleting
    const chat = getChat(chatId);
    const isLastMessage = chat?.lastMessageId === messageId;

    // Get the message being deleted to check if it was sent by current user
    const messages = getChatMessages(chatId);
    const messageBeingDeleted = messages.find(msg => msg.id === messageId);
    const isDeletedByCurrentUser = messageBeingDeleted?.senderId === currentUserId;

    console.log('🗑️ Message type being deleted:', messageBeingDeleted?.type, 'isDeletedByCurrentUser:', isDeletedByCurrentUser);

    updateMessage(chatId, messageId, {
      isDeleted: true,
      content: '', // Clear the content
      mediaItems: [], // Clear media items for deleted media messages
      mediaUrl: undefined, // Clear media URL
      fileUrl: undefined, // Clear file URL
    });

    console.log('✅ Message marked as deleted in Redux');

    if (isLastMessage && messageBeingDeleted) {
      const deletedMessageText = isDeletedByCurrentUser
        ? "You deleted this message."
        : "This message was deleted.";

      updateChat(chatId, {
        lastMessage: deletedMessageText,
        lastMessageId: messageId,
        lastMessageTime: messageBeingDeleted.timestamp,
        lastMessageSenderId: messageBeingDeleted.senderId,
        lastSender: isDeletedByCurrentUser ? 'You' : messageBeingDeleted.senderName,
        lastMessageStatus: isDeletedByCurrentUser ? messageBeingDeleted.status : undefined
      });
    }
    setDeleteModalVisible(false);
    setContextMenuVisible(false);
    setSelectedMessage(null);
    setMessageToDelete(null);
    setIsDeleting(false);

    deleteMessage(chatId, messageId, 'soft_delete').catch((error) => {
      console.log('Failed to delete message for everyone (background):', error);
    });
  }

  const handleSaveEdit = async (messageId: string, newContent: string) => {
    if (!messageId || !chatId || !newContent.trim() || isEditing) return;

    setIsEditing(true);
    try {
      const response = await editMessage(chatId, messageId, {
        content: newContent.trim()
      });

      if (response.success && response.message) {
        // Update message in Redux state with API response
        updateMessage(chatId, messageId, {
          content: response.message.content,
          isEdited: response.message.is_edited
        });
      } else {
        throw new Error('Failed to edit message');
      }
    } catch (error) {
      console.error('Failed to edit message:', error);
      // Optionally show error toast to user
    } finally {
      setIsEditing(false);
      // Clear edit mode
      setEditingMessage(null);
      setMessage('');
      setIsEmojiPickerVisible(false);
    }
  }

  const handleCancelEdit = () => {
    setEditingMessage(null);
    setMessage('');
    setIsEmojiPickerVisible(false);
  }

  const handleCancelReply = () => {
    setReplyingToMessage(null);
    setReplyingToUserName(null);
  }

  // Selection mode handlers
  const handleMessageSelect = (messageId: string) => {
    // Ignore tap if we just entered selection mode (prevents deselection after long press)
    if (justEnteredSelectionModeRef.current) {
      return;
    }

    setSelectedMessageIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });
  }

  const handleSelectAll = () => {
    const allMessageIds = messages
      .filter((item): item is ReduxMessage => 'id' in item && typeof item.id === 'string' && item.type !== 'date')
      .map(msg => msg.id);
    setSelectedMessageIds(new Set(allMessageIds));
  }

  const handleCancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedMessageIds(new Set());
  }



  const handleHeaderActionPress = (action: 'reply' | 'copy' | 'pin' | 'edit' | 'delete' | 'report' | 'seen-by', position?: { x: number; y: number; width: number }) => {
    if (selectedMessageIds.size === 0) return;

    // Get the first selected message
    const selectedIds = Array.from(selectedMessageIds);
    const firstSelectedMessage = messages.find(
      (item): item is ReduxMessage => 'id' in item && selectedIds.includes(item.id)
    );

    if (!firstSelectedMessage) return;

    // Set selected message for action handlers
    setSelectedMessage(firstSelectedMessage);

    // Handle actions
    switch (action) {
      case 'reply':
        if (firstSelectedMessage.senderId === currentUserId) {
          setReplyingToUserName('You');
        } else {
          setReplyingToUserName(firstSelectedMessage.senderName || 'Unknown');
        }
        setReplyingToMessage(firstSelectedMessage);
        handleCancelSelection();
        break;
      case 'copy':
        if (firstSelectedMessage.content) {
          Clipboard.setString(firstSelectedMessage.content);
          showCopiedToast();
          handleCancelSelection();
        }
        break;
      case 'pin':
        setMessageToPin(firstSelectedMessage);
        // Use position from pin icon if provided, otherwise use a default position
        if (position) {
          setPinModalPosition(position);
        } else {
          // Fallback: use a default position near top-right
          setPinModalPosition({
            x: Dimensions.get('window').width - 100,
            y: 100,
            width: 200
          });
        }
        setPinModalVisible(true);
        // Don't cancel selection mode here - it will be cancelled after pin action completes
        break;
      case 'edit':
        if (firstSelectedMessage.senderId === currentUserId && firstSelectedMessage.content) {
          setEditingMessage(firstSelectedMessage);
          setMessage(firstSelectedMessage.content);
          handleCancelSelection();
        }
        break;
      case 'delete':
        handleSelectionDelete()
        break;
      case 'report':
        setMessageToReport(firstSelectedMessage);
        setReportModalVisible(true);
        handleCancelSelection();
        break;
      case 'seen-by':
        setMessageForReadReceipts(firstSelectedMessage);
        if (position) {
          setReadReceiptsModalPosition(position);
        } else {
          setReadReceiptsModalPosition({
            x: Dimensions.get('window').width - 100,
            y: 100,
            width: 280
          });
        }
        setReadReceiptsModalVisible(true);
        break;
    }
  }

  const allSelectedMessagesFromCurrentUser = useMemo(() => {
    if (selectedMessageIds.size === 0) return false;
    const selectedIds = Array.from(selectedMessageIds);
    const selectedMessages = messages
      .filter((item): item is ReduxMessage => 'id' in item && selectedIds.includes(item.id));
    return selectedMessages.length > 0 && selectedMessages.every(msg => msg.senderId === currentUserId);
  }, [selectedMessageIds, messages, currentUserId]);

  // Show "Delete for everyone" in selection delete modal only when all selected are from current user and none are deleted
  const showDeleteForEveryoneForSelection = useMemo(() => {
    if (selectedMessageIds.size === 0) return false;
    const selectedIds = Array.from(selectedMessageIds);
    const selectedMessages = messages
      .filter((item): item is ReduxMessage => 'id' in item && selectedIds.includes(item.id));
    if (selectedMessages.length === 0) return false;
    const allFromCurrentUser = selectedMessages.every(msg => msg.senderId === currentUserId);
    const noneDeleted = selectedMessages.every(msg => !msg.isDeleted);
    return allFromCurrentUser && noneDeleted;
  }, [selectedMessageIds, messages, currentUserId]);

  const handleSelectionDelete = () => {
    // Show delete confirmation modal
    setDeleteSelectionModalVisible(true);
  }

  const handleDeleteSelectedMessages = async () => {
    const selectedIds = Array.from(selectedMessageIds);
    if (selectedIds.length === 0 || !chatId || isDeleting) return;

    setIsDeleting(true);

    // Check if the last message is in the selected messages
    const chat = getChat(chatId);
    const isLastMessageDeleted = chat?.lastMessageId && selectedIds.includes(chat.lastMessageId);

    // Get the new last message BEFORE marking as deleted
    // Filter out deleted messages to find the actual last visible message
    let newLastMessageData = null;
    if (isLastMessageDeleted) {
      const currentMessages = getChatMessages(chatId).filter(msg => !msg.isDeleted && !selectedIds.includes(msg.id));
      // Find the last message that is NOT being deleted
      if (currentMessages.length > 0) {
        newLastMessageData = currentMessages[currentMessages.length - 1];
      }
    }

    selectedIds.forEach(messageId => {
      removeMessage(chatId, messageId);
    });

    // If the last message was deleted, update the chat with the new last message
    if (isLastMessageDeleted) {
      if (newLastMessageData) {
        updateChat(chatId, {
          lastMessage: newLastMessageData.content,
          lastMessageId: newLastMessageData.id,
          lastMessageTime: newLastMessageData.timestamp
        });
      } else {
        // No messages left in the chat
        updateChat(chatId, {
          lastMessage: '',
          lastMessageId: undefined,
          lastMessageTime: undefined
        });
      }
    }

    setDeleteSelectionModalVisible(false);
    handleCancelSelection();
    setIsDeleting(false);

    // Continue API calls in background (fire and forget)
    const deletePromises = selectedIds.map(messageId =>
      deleteMessage(chatId, messageId, 'delete_for_me').catch((error) => {
        console.error(`Failed to delete message ${messageId} for me (background):`, error);
      })
    );
    Promise.all(deletePromises).catch((error) => {
      console.error('Some messages failed to delete (background):', error);
    });
  }

  const handleDeleteSelectedForEveryone = async () => {
    const selectedIds = Array.from(selectedMessageIds);
    if (selectedIds.length === 0 || !chatId || isDeleting) return;

    setIsDeleting(true);

    // Check if the last message is in the selected messages (get message data before updating)
    const chat = getChat(chatId);
    const isLastMessageDeleted = chat?.lastMessageId && selectedIds.includes(chat.lastMessageId);
    const lastMessageDataBeforeDelete = isLastMessageDeleted && chat?.lastMessageId
      ? getChatMessages(chatId).find(m => m.id === chat.lastMessageId)
      : null;

    selectedIds.forEach(messageId => {
      updateMessage(chatId, messageId, {
        isDeleted: true,
        content: ''
      });
    });

    if (isLastMessageDeleted && chat && lastMessageDataBeforeDelete) {
      const isDeletedByCurrentUser = lastMessageDataBeforeDelete.senderId === currentUserId;
      const deletedMessageText = isDeletedByCurrentUser
        ? 'You deleted this message.'
        : 'This message was deleted.';
      updateChat(chatId, {
        lastMessage: deletedMessageText,
        lastMessageId: chat.lastMessageId,
        lastMessageTime: lastMessageDataBeforeDelete.timestamp,
        lastMessageSenderId: lastMessageDataBeforeDelete.senderId,
        lastSender: isDeletedByCurrentUser ? 'You' : lastMessageDataBeforeDelete.senderName,
        lastMessageStatus: isDeletedByCurrentUser ? lastMessageDataBeforeDelete.status : undefined
      });
    }

    // Close modal and exit selection mode immediately
    setDeleteSelectionModalVisible(false);
    handleCancelSelection();
    setIsDeleting(false);

    const deletePromises = selectedIds.map(messageId =>
      deleteMessage(chatId, messageId, 'soft_delete').catch((error) => {
        console.error(`Failed to delete message ${messageId} for everyone (background):`, error);
      })
    );
    Promise.all(deletePromises).catch((error) => {
      console.error('Some messages failed to delete (background):', error);
    });
  }

  const handleSelectionForward = () => {
    // TODO: Implement forward for selected messages
  }

  function handleSelectionReply() {
    // TODO: Implement reply for selected messages (reply to the first selected message)
    const firstSelectedId = Array.from(selectedMessageIds)[0];
    if (firstSelectedId) {
      const message = messages.find((item): item is ReduxMessage =>
        'id' in item && item.id === firstSelectedId
      );
      if (message) {
        setReplyingToMessage(message);
        if (message.senderId === currentUserId) {
          setReplyingToUserName('You');
        } else
          setReplyingToUserName(message.senderName || 'Unknown');
        handleCancelSelection();
      }
    }
  }

  function handleContextMenuAction(action: 'reply' | 'copy' | 'pin' | 'forward' | 'select' | 'delete' | 'report' | 'edit' | 'seen-by') {
    if (!selectedMessage) return;

    // For deleted messages, only allow delete action
    if (selectedMessage.isDeleted && action !== 'delete') {
      return;
    }

    switch (action) {
      case 'reply':
        if (selectedMessage.senderId === currentUserId) {
          setReplyingToUserName('You');
        } else
          setReplyingToUserName(selectedMessage.senderName || 'Unknown');
        setReplyingToMessage(selectedMessage);
        setContextMenuVisible(false);
        setSelectedMessage(null);
        break;
      case 'copy':
        if (selectedMessage.content) {
          Clipboard.setString(selectedMessage.content);
          showCopiedToast();
        }
        break;
      case 'pin':
        setMessageToPin(selectedMessage);
        if (longPressOverlayVisible) {
          setLongPressOverlayShowPinOptions(true);
        } else {
          setPinModalPosition(
            contextMenuPosition ?? {
              x: Dimensions.get('window').width / 2,
              y: Dimensions.get('window').height / 2,
              width: 200,
            }
          );
          setContextMenuVisible(false);
          setPinModalVisible(true);
        }
        break;
      case 'forward':
        console.log('Forward message:', selectedMessage.id);
        break;
      case 'select':
        setIsSelectionMode(true);
        setSelectedMessageIds(new Set([selectedMessage.id]));
        setContextMenuVisible(false);
        setSelectedMessage(null);
        break;
      case 'edit':
        setEditingMessage(selectedMessage);
        setMessage(selectedMessage.content);
        setContextMenuVisible(false);
        setSelectedMessage(null);
        break;
      case 'delete':
        if (selectedMessage.isSent) {
          setMessageToDelete(selectedMessage);
          setDeleteModalVisible(true);
        } else {
          handleDeleteForMe(selectedMessage.id);
        }
        break;
      case 'report':
        setMessageToReport(selectedMessage);
        setContextMenuVisible(false);
        setSelectedMessage(null);
        setReportModalVisible(true);
        break;
      case 'seen-by':
        setMessageForReadReceipts(selectedMessage);
        if (longPressOverlayVisible) {
          // From long-press overlay: show Seen by list inside overlay (context menu hides, Seen by appears)
          setLongPressOverlayShowSeenBy(true);
        } else {
          setContextMenuVisible(false);
          setSelectedMessage(null);
          setReadReceiptsModalVisible(true);
        }
        break;
    }
  }

  const isLocalMediaUri = (u: string | undefined) =>
    !!u && (u.startsWith('file://') || u.startsWith('ph://') || u.startsWith('content://'));

  /** Derive display media from any message (handles API/socket format). Uses url only; for sender, prefers existing local URL so video does not re-render after socket update. */
  const getDisplayMediaItems = useCallback((msg: ReduxMessage): Array<{ id: string; url: string; type: 'image' | 'video'; thumbnailUrl?: string; duration?: number; width?: number; height?: number; blurhash?: string }> | null => {
    if (msg.isDeleted) return null;
    const typeRaw = (msg as any).type ?? '';
    const typeStr = String(typeRaw).toLowerCase();
    if (typeStr === 'file') return null;
    if (typeStr === 'audio') return null;
    const isImage = typeStr === 'image';
    const isVideo = typeStr === 'video';
    const hasMediaIds = (msg.mediaIds?.length ?? 0) > 0;
    const hasMediaUrl = !!(msg.mediaUrl && String(msg.mediaUrl).trim());
    const hasMediaItems = msg.mediaItems && msg.mediaItems.length > 0 && msg.mediaItems.some((m: any) => /^(image|video)$/i.test(m.type ?? ''));
    const attachments = (msg as any).attachments;
    const mediaAttachments = attachments && Array.isArray(attachments)
      ? attachments.filter((a: any) => {
        const t = (a.type || '').toUpperCase();
        return t === 'IMAGE' || t === 'VIDEO';
      })
      : [];
    const firstMediaAttachment = mediaAttachments[0];

    if (hasMediaItems && msg.mediaItems!.length > 0) {
      return msg.mediaItems!.map((m: any) => ({
        id: m.id,
        url: m.url || '',
        type: (/^video$/i.test(m.type ?? '') ? 'video' : 'image') as 'image' | 'video',
        thumbnailUrl: m.thumbnailUrl ?? undefined,
        duration: m.duration,
        width: m.width,
        height: m.height,
        blurhash: m.blurhash ?? undefined,
      }));
    }
    if (mediaAttachments.length > 0) {
      return mediaAttachments.map((a: any, index: number) => {
        const isVideoAtt = (a.type || '').toUpperCase() === 'VIDEO';
        const displayUrl = (a.url && String(a.url).trim()) ? a.url : '';
        if (!displayUrl) return null;
        const thumbUrl = a.thumbnail_url ?? (a as any).thumbnail ?? a.metadata?.thumbnail_uri;
        const blurhash = a.metadata?.blurhash && String(a.metadata.blurhash).trim() ? String(a.metadata.blurhash).trim() : undefined;
        return {
          id: a.id || `${msg.id}-${index}`,
          url: displayUrl,
          type: (isVideoAtt ? 'video' : 'image') as 'image' | 'video',
          thumbnailUrl: isVideoAtt ? thumbUrl : undefined,
          duration: a.duration_seconds,
          width: a.width,
          height: a.height,
          blurhash,
        };
      }).filter(Boolean) as Array<{ id: string; url: string; type: 'image' | 'video'; thumbnailUrl?: string; duration?: number; width?: number; height?: number; blurhash?: string }>;
    }
    const url = msg.mediaUrl || (msg.mediaIds?.[0] ? `media/${msg.mediaIds[0]}` : '') || (firstMediaAttachment?.url && String(firstMediaAttachment.url).trim() ? firstMediaAttachment.url : '');
    const thumbUrl = firstMediaAttachment?.thumbnail_url ?? (firstMediaAttachment as any)?.thumbnail ?? firstMediaAttachment?.metadata?.thumbnail_uri;
    const blurhashFallback = firstMediaAttachment?.metadata?.blurhash && String(firstMediaAttachment.metadata.blurhash).trim() ? String(firstMediaAttachment.metadata.blurhash).trim() : undefined;
    const mediaIdForFallback = msg.mediaIds?.[0] ?? msg.id;
    if ((isImage || isVideo || hasMediaIds || firstMediaAttachment) && url) {
      const mediaType = isVideo || (firstMediaAttachment?.type || '').toUpperCase() === 'VIDEO' ? 'video' : 'image';
      return [{ id: mediaIdForFallback, url, type: mediaType, thumbnailUrl: mediaType === 'video' ? thumbUrl : undefined, blurhash: blurhashFallback }];
    }
    if (hasMediaIds || hasMediaUrl) {
      return [{ id: mediaIdForFallback, url: msg.mediaUrl || (msg.mediaIds?.[0] ? `media/${msg.mediaIds[0]}` : ''), type: 'image' as const, blurhash: blurhashFallback }];
    }
    return null;
  }, []);

  /** Build repliedMessage payload for MessageBubble, including replyType and thumbnailUrl for media replies. */
  const getRepliedMessagePayload = useCallback(
    (repliedMessage: ReduxMessage | undefined): { id: string; content: string; senderName: string; senderId: string; replyType?: 'text' | 'image' | 'video' | 'file'; thumbnailUrl?: string } | undefined => {
      if (!repliedMessage || !('id' in repliedMessage)) return undefined;
      const base = {
        id: repliedMessage.id,
        content: repliedMessage.content ?? '',
        senderName: repliedMessage.senderName ?? '',
        senderId: repliedMessage.senderId ?? '',
      };
      const displayMedia = getDisplayMediaItems(repliedMessage);
      if (displayMedia?.length) {
        const first = displayMedia[0];
        return {
          ...base,
          replyType: first.type,
          thumbnailUrl: first.thumbnailUrl || first.url,
        };
      }
      const typeStr = String((repliedMessage as any).type ?? '').toLowerCase();
      if (typeStr === 'file') return { ...base, replyType: 'file' as const };
      return base;
    },
    [getDisplayMediaItems]
  );

  const renderLongPressMessagePreview = useCallback(
    (msg: ReduxMessage) => {
      const repliedMessage = msg.replyTo
        ? messages.find((m): m is ReduxMessage => 'id' in m && m.id === msg.replyTo)
        : undefined;
      const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });

      const isAudioMessage = msg.type === 'audio' || (msg.attachments && msg.attachments.length > 0 && msg.attachments[0].type === 'AUDIO');
      if (isAudioMessage && (msg.fileUrl || (msg.attachments?.[0] as any)?.url)) {
        const audioUrl = msg.fileUrl || (msg.attachments?.[0] as any)?.url;
        const attachment = msg.attachments?.[0] as any;
        const audioDuration = msg.metadata?.duration ||
          attachment?.duration_seconds ||
          attachment?.duration ||
          0;
        const playableAudioUrl = cachedAudioPaths.get(msg.id) || audioUrl;

        return (
          <AudioMessageBubble
            audioUrl={playableAudioUrl}
            duration={audioDuration}
            timestamp={timeStr}
            isSent={msg.isSent || false}
            isRead={msg.isRead}
            status={msg.status}
            uploadProgress={msg.uploadProgress}
            isEdited={msg.isEdited}
            isPlaying={false}
            messageId={msg.id}
            isGroupChat={isGroupChat}
            senderAvatar={msg.senderAvatar}
            senderName={msg.senderName}
            senderId={msg.senderId}
            onAvatarPress={handleAvatarPress}
            reactions={msg.reactions}
            reactionsEnabled={reactionsEnabled}
            onDoubleTap={() => handleDoubleTapReact(msg)}
          />
        );
      }

      const displayMediaItems = getDisplayMediaItems(msg);
      if (displayMediaItems && displayMediaItems.length > 0) {
        return (
          <MediaMessageBubble
            mediaItems={displayMediaItems}
            caption={msg.content}
            mentions={msg.mentions}
            timestamp={timeStr}
            isSent={msg.isSent || false}
            isRead={msg.isRead}
            status={msg.status}
            uploadProgress={msg.uploadProgress}
            isEdited={msg.isEdited}
            reactions={msg.reactions}
            isGroupChat={isGroupChat}
            senderAvatar={msg.senderAvatar}
            senderName={msg.senderName}
            senderId={msg.senderId}
            onAvatarPress={handleAvatarPress}
            reactionsEnabled={reactionsEnabled}
            onMediaPress={(_, index) => handleChatMediaPress(displayMediaItems, index, msg.isSent)}
            onDoubleTap={() => handleDoubleTapReact(msg)}
            isDownloading={!msg.isSent && downloadingMessageIds.includes(msg.id)}
          />
        );
      }

      if (msg.type === 'file' && (msg.fileName || msg.fileUrl || msg.mediaUrl)) {
        const firstAtt = msg.attachments?.[0] as any;
        const fileUrl = firstAtt?.url ?? msg.fileUrl ?? msg.mediaUrl ?? (msg.attachments?.[0] as any)?.url;
        const fileName = msg.fileName || (fileUrl ? fileUrl.split('/').pop() || 'Unknown File' : 'Unknown File');
        const fileBubbleProps = {
          fileName,
          fileUrl,
          fileSize: msg.fileSize,
          fileType: fileName ? fileName.split('.').pop()?.toUpperCase() : undefined,
          timestamp: timeStr,
          isSent: msg.isSent || false,
          isRead: msg.isRead,
          status: msg.status,
          uploadProgress: msg.uploadProgress,
          isEdited: msg.isEdited,
          isGroupChat,
          senderAvatar: msg.senderAvatar,
          senderName: msg.senderName,
          senderId: msg.senderId,
          onAvatarPress: handleAvatarPress,
          onDoubleTap: () => handleDoubleTapReact(msg),
          reactions: msg.reactions,
          reactionsEnabled,
          caption: msg.content,
          isDownloading: !msg.isSent && downloadingMessageIds.includes(msg.id),
        };
        return (
          <FileMessageBubble
            {...fileBubbleProps}
            onFilePress={() => handleFileMessagePress(msg)}
          />
        );
      }

      if (msg.type === 'transaction') {
        const tx = msg.metadata?.transaction;
        const transactionMetadata = tx?.amount != null && tx?.asset
          ? { amount: String(tx.amount), asset: String(tx.asset).toUpperCase() }
          : undefined;
        return (
          <MessageBubble
            text={msg.content}
            timestamp={timeStr}
            isSent={msg.isSent || false}
            isRead={msg.isRead}
            status={msg.status}
            isEdited={msg.isEdited}
            isDeleted={msg.isDeleted}
            currentUserId={currentUserId}
            reactions={msg.reactions}
            isGroupChat={isGroupChat}
            senderAvatar={msg.senderAvatar}
            senderName={msg.senderName}
            senderId={msg.senderId}
            onAvatarPress={handleAvatarPress}
            reactionsEnabled={reactionsEnabled}
            longPressOverlayVisible={true}
            onDoubleTap={() => handleDoubleTapReact(msg)}
            variant="transaction"
            ctaLabel="Open Wallet"
            transactionMetadata={transactionMetadata}
          />
        );
      }

      return (
        <MessageBubble
          text={msg.content}
          timestamp={timeStr}
          isSent={msg.isSent || false}
          isRead={msg.isRead}
          status={msg.status}
          isEdited={msg.isEdited}
          isDeleted={msg.isDeleted}
          linkPreview={msg.linkPreview ? {
            url: msg.linkPreview.url,
            title: msg.linkPreview.title,
            description: msg.linkPreview.description || '',
            siteName: msg.linkPreview.siteName,
            imageUrl: msg.linkPreview.imageUrl,
          } : undefined}
          replyTo={msg.replyTo}
          repliedMessage={getRepliedMessagePayload(repliedMessage)}
          currentUserId={currentUserId}
          reactions={msg.reactions}
          isGroupChat={isGroupChat}
          senderAvatar={msg.senderAvatar}
          senderName={msg.senderName}
          senderId={msg.senderId}
          onAvatarPress={handleAvatarPress}
          reactionsEnabled={reactionsEnabled}
          longPressOverlayVisible={true}
          onDoubleTap={() => handleDoubleTapReact(msg)}
          mentions={msg.mentions}
        />
      );
    },
    [
      messages,
      currentUserId,
      isGroupChat,
      reactionsEnabled,
      handleAvatarPress,
      getDisplayMediaItems,
      getRepliedMessagePayload,
      handleChatMediaPress,
      handleFileMessagePress,
      cachedAudioPaths,
    ]
  );

  async function handleSelectionShareMessage() {
    if (selectedMessageIds.size === 0) return;

    try {
      const selectedIds = Array.from(selectedMessageIds);
      const selectedMessages = messages
        .filter((item): item is ReduxMessage => 'id' in item && selectedIds.includes(item.id))
        .sort((a, b) => a.timestamp - b.timestamp); // Sort by timestamp

      if (selectedMessages.length === 0) return;

      const chatName = chatData.name || 'Chat';
      let shareText = `Messages from ${chatName}\n\n`;

      selectedMessages.forEach((msg, index) => {
        const date = new Date(msg.timestamp);
        const timeStr = date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        const dateStr = date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
        });

        const senderName = msg.senderId === currentUserId
          ? 'You'
          : (msg.senderName || 'Unknown');

        shareText += `${senderName} - ${dateStr} ${timeStr}\n`;

        if (msg.content) {
          shareText += `${msg.content}\n`;
        }

        if (msg.mediaUrl || (msg.type === 'image' && msg.linkPreview?.imageUrl)) {
          shareText += `[Media]\n`;
        }

        if (index < selectedMessages.length - 1) {
          shareText += '\n';
        }
      });

      const shareOptions = {
        title: `Share messages from ${chatName}`,
        message: shareText,
        subject: `Messages from ${chatName}`
      };

      await Share.open(shareOptions);
    } catch (error: any) {
      if (error?.message !== 'User did not share') {
        console.error('Error sharing messages:', error);
      }
    }
  }

  async function handlePinForMe() {
    if (!messageToPin || !chatId || !currentUserId || !canPinMessages) return;

    const messageId = messageToPin.id;
    const previousIsPinnedForMe = messageToPin.isPinnedForMe;
    const previousPinnedAt = messageToPin.pinnedAt;
    const optimisticPinnedAt = new Date().toISOString();

    updateMessage(chatId, messageId, {
      isPinnedForMe: true,
      pinnedAt: optimisticPinnedAt
    });

    setMessageToPin(null);
    setPinModalVisible(false);
    setPinModalPosition(undefined);

    // Exit selection mode after pinning
    handleCancelSelection();

    try {
      const response = await pinMessage(chatId, messageId, 'for_me');

      if (!response.success) {
        updateMessage(chatId, messageId, {
          isPinnedForMe: previousIsPinnedForMe,
          pinnedAt: previousPinnedAt
        });
        console.error('❌ Failed to pin message:', response.message);
        // You can show an error toast here if needed
      }
    } catch (error: any) {
      updateMessage(chatId, messageId, {
        isPinnedForMe: previousIsPinnedForMe,
        pinnedAt: previousPinnedAt
      });
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to pin message';
      console.error('❌ Error pinning message:', errorMessage);
      // You can show an error toast here if needed
    }
  }

  async function handlePinForBoth() {
    if (!messageToPin || !chatId || !canPinMessages) return;

    const messageId = messageToPin.id;
    const previousIsPinnedForEveryone = messageToPin.isPinnedForEveryone;
    const previousPinnedAt = messageToPin.pinnedAt;
    const optimisticPinnedAt = new Date().toISOString();

    updateMessage(chatId, messageId, {
      isPinnedForEveryone: true,
      pinnedAt: optimisticPinnedAt
    });

    setMessageToPin(null);
    setPinModalVisible(false);
    setPinModalPosition(undefined);

    // Exit selection mode after pinning
    handleCancelSelection();

    try {
      const response = await pinMessage(chatId, messageId, 'for_everyone');

      if (!response.success) {
        updateMessage(chatId, messageId, {
          isPinnedForEveryone: previousIsPinnedForEveryone,
          pinnedAt: previousPinnedAt
        });
        console.error('❌ Failed to pin message:', response.message);
        // You can show an error toast here if needed
      }
      // If successful, WebSocket event will eventually confirm the update
    } catch (error: any) {
      updateMessage(chatId, messageId, {
        isPinnedForEveryone: previousIsPinnedForEveryone,
        pinnedAt: previousPinnedAt
      });
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to pin message';
      console.error('❌ Error pinning message:', errorMessage);
    }
  }

  async function handleUnpinMessage(messageId: string) {
    if (!chatId) return;

    const chatMessages = getChatMessages(chatId);
    const message = chatMessages.find(msg => msg.id === messageId);
    if (!message) return;

    const previousIsPinnedForMe = message.isPinnedForMe;
    const previousIsPinnedForEveryone = message.isPinnedForEveryone;
    const previousPinnedAt = message.pinnedAt;

    const isPinnedForMe = message.isPinnedForMe === true;
    const isPinnedForEveryone = message.isPinnedForEveryone === true;

    // Optimistic update: immediately clear the pin states in UI
    updateMessage(chatId, messageId, {
      isPinnedForMe: false,
      isPinnedForEveryone: false,
      pinnedAt: null
    });

    try {
      const unpinPromises: Promise<any>[] = [];

      // Try unpinning both types in parallel
      if (isPinnedForMe) {
        unpinPromises.push(unpinMessage(chatId, messageId, 'for_me'));
      }
      if (isPinnedForEveryone) {
        unpinPromises.push(unpinMessage(chatId, messageId, 'for_everyone'));
      }

      const results = await Promise.allSettled(unpinPromises);

      const hasFailure = results.some(result =>
        result.status === 'rejected' ||
        (result.status === 'fulfilled' && !result.value.success)
      );

      if (hasFailure) {
        updateMessage(chatId, messageId, {
          isPinnedForMe: previousIsPinnedForMe,
          isPinnedForEveryone: previousIsPinnedForEveryone,
          pinnedAt: previousPinnedAt
        });
        console.error('❌ Failed to unpin message');
      }
    } catch (error: any) {
      updateMessage(chatId, messageId, {
        isPinnedForMe: previousIsPinnedForMe,
        isPinnedForEveryone: previousIsPinnedForEveryone,
        pinnedAt: previousPinnedAt
      });
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to unpin message';
      console.error('❌ Error unpinning message:', errorMessage);
      // You can show an error toast here if needed
    }
  }

  async function handleUnpinAll() {
    if (!chatId || pinnedMessages.length === 0) return;

    try {
      // Unpin all messages in parallel
      const unpinPromises = pinnedMessages.map(async (msg) => {
        try {
          // Try unpinning for_me first, then for_everyone if that fails
          const response = await unpinMessage(chatId, msg.id, 'for_me');
          if (!response.success) {
            // If for_me fails, try for_everyone
            await unpinMessage(chatId, msg.id, 'for_everyone');
          }
        } catch (error) {
          console.error(`❌ Error unpinning message ${msg.id}:`, error);
          // Continue with other messages even if one fails
        }
      });

      await Promise.all(unpinPromises);

      // Clear local pinned messages state
      setPinnedMessages([]);
    } catch (error) {
      console.error('❌ Error unpinning all messages:', error);
      // You can show an error toast here if needed
    }
  }

  function handlePinnedSectionLongPress() {
    if (pinnedMessages.length > 0) {
      setPinnedMessagesModalVisible(true);
    }
  }

  function handlePinnedMessagePress(message: ReduxMessage) {
    if (!listRef.current) return;

    const messageIndex = messages.findIndex((msg) => {
      if ('type' in msg && msg.type === 'date') {
        return false;
      }
      return 'id' in msg && msg.id === message.id;
    });

    if (messageIndex !== -1) {
      setHighlightedMessageId(message.id);

      requestAnimationFrame(() => {
        setTimeout(() => {
          if (listRef.current) {
            try {
              listRef.current.scrollToIndex({
                index: messageIndex,
                animated: true,
                viewOffset: 100,
                viewPosition: 0.3
              });
            } catch (error) {
              console.log('Failed to scroll to pinned message, trying alternative method:', error);
              const estimatedOffset = messageIndex * 80;
              listRef.current.scrollToOffset({
                offset: estimatedOffset,
                animated: true
              });
            }
          }

          setTimeout(() => {
            setHighlightedMessageId(null);
          }, 2000);
        }, 100);
      });
    }
  }

  function handlePinnedMessageLongPress(message: ReduxMessage, event: any) {
    const { pageX, pageY } = event.nativeEvent;
    setSelectedMessage(message);
    setContextMenuPosition({
      x: pageX,
      y: pageY,
      width: Dimensions.get('window').width * 0.75
    });
    setContextMenuVisible(true);
  }

  useEffect(() => {
    if (messages && Array.isArray(messages) && messages.length > 0 && listRef.current) {
      const hasScrolled = hasScrolledToBottomRef.current[chatId];
      const initialDone = initialScrollDoneRef.current[chatId];

      if (!hasScrolled && !initialDone && isNearBottomRef.current) {
        const scrollToBottom = () => {
          if (listRef.current && messages.length > 0 && isNearBottomRef.current) {
            try {
              // Scroll to bottom without animation for instant positioning (like WhatsApp)
              listRef.current.scrollToIndex({
                index: Math.max(messages.length - 1, 0),
                animated: false,
                viewOffset: 0,
                viewPosition: 1
              });
              hasScrolledToBottomRef.current[chatId] = true;
              initialScrollDoneRef.current[chatId] = true;
              lastMessageCountRef.current[chatId] = messages.length;
            } catch (error) {
              // If scrollToIndex fails, try scrollToEnd
              setTimeout(() => {
                if (listRef.current && messages.length > 0) {
                  try {
                    listRef.current.scrollToEnd({ animated: false });
                    hasScrolledToBottomRef.current[chatId] = true;
                    initialScrollDoneRef.current[chatId] = true;
                    lastMessageCountRef.current[chatId] = messages.length;
                  } catch (retryError) {
                    // Final fallback with scrollToIndex
                    setTimeout(() => {
                      if (listRef.current && messages.length > 0) {
                        try {
                          listRef.current.scrollToIndex({
                            index: Math.max(messages.length - 1, 0),
                            animated: false,
                            viewOffset: 0,
                            viewPosition: 1
                          });
                          hasScrolledToBottomRef.current[chatId] = true;
                          initialScrollDoneRef.current[chatId] = true;
                          lastMessageCountRef.current[chatId] = messages.length;
                        } catch (finalError) {
                          console.log('Final scrollToIndex attempt failed:', finalError);
                        }
                      }
                    }, 100);
                  }
                }
              }, 50);
            }
          }
        };

        // Use requestAnimationFrame for immediate positioning without visible scroll
        requestAnimationFrame(() => {
          scrollToBottom();
        });
      }
    }
  }, [messages?.length, chatId, isLoadingMessages]);

  // Keep at bottom only when a new message is added and user is currently at bottom (not on reaction or when user is in middle)
  useEffect(() => {
    if (messages && Array.isArray(messages) && messages.length > 0 && listRef.current && hasScrolledToBottomRef.current[chatId]) {
      const prevCount = lastMessageCountRef.current[chatId] ?? 0;
      if (messages.length <= prevCount) return; // No new message; do not scroll (e.g. reaction added)
      if (!isNearBottomRef.current) return; // User is not at bottom; do not scroll

      let timeoutId: NodeJS.Timeout;
      requestAnimationFrame(() => {
        timeoutId = setTimeout(() => {
          if (listRef.current && messages.length > 0) {
            try {
              listRef.current.scrollToIndex({
                index: Math.max(messages.length - 1, 0),
                animated: true,
                viewOffset: 0,
                viewPosition: 1
              });
              lastMessageCountRef.current[chatId] = messages.length;
            } catch (error) {
            }
          }
        }, 100);
      });

      return () => {
        if (timeoutId) clearTimeout(timeoutId);
      };
    }
  }, [messages?.length, chatId]);

  // Debug: Log messages with reactions
  if (__DEV__) {
    const messagesWithReactions = messages.filter((msg: any) =>
      'reactions' in msg && msg.reactions && msg.reactions.length > 0
    );
    if (messagesWithReactions.length > 0) {
    }
  }


  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: COLORS.bottomSheetBg }}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle='light-content'
        backgroundColor={COLORS.bottomSheetBg}
      />
      <View className="flex-1" style={{ backgroundColor: '#0b0d13' }}>
        <ImageBackground
          source={BackgroundImage}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          className="flex-1"
        />
        <KeyboardAvoidingView
          behavior={'padding'}
          className="flex-1"
        >
          <View className="flex-1" style={{ backgroundColor: 'transparent', minHeight: 0 }}>
            {/* Hidden Waveform for recording (ref used by handleStartRecording / stopRecord) */}
            <View className="absolute opacity-0 w-px h-px overflow-hidden pointer-events-none">
              <Waveform
                ref={liveWaveformRef}
                mode="live"
                candleSpace={1}
                candleWidth={1}
                candleHeightScale={1}
                containerStyle={{ width: 1, height: 1 }}
              />
            </View>
            {/* Hide header when search is focused */}
            {!isSearchFocused && (
              <MessagesHeader
                name={chatData.name}
                lastSeen={isGroupChat ? undefined : chatData.lastSeen}
                memberCount={isGroupChat ? chatData.memberCount : undefined}
                avatar={chatData.avatar || ''}
                onBack={handleBack}
                onAvatarPress={() => {
                  if (isGroupChat && groupId) {
                    navigation.navigate('GroupChatProfileView', {
                      groupId,
                      chatId,
                      groupName: groupName || chatData.name,
                      groupAvatar: groupAvatar || chatData.avatar,
                      memberCount: memberCount || chatData.memberCount,
                    });
                  } else if (!isGroupChat && userId) {
                    navigation.navigate('ChatProfileDetail', {
                      userId,
                      chatId,
                      userData: userData || {
                        id: userId,
                        name: chatData.name,
                        avatar: chatData.avatar,
                      },
                      presenceStatus: otherUserPresence?.status as 'online' | 'offline' | 'away' | 'busy' | undefined,
                      lastSeen: chatData.lastSeen,
                    });
                  }
                }}
                canPinMessages={canPinMessages}
                onMenuPress={handleMoreMenuPress}
                isGroupChat={isGroupChat}
                moreButtonRef={moreButtonRef}
                isSelectionMode={isSelectionMode}
                selectedCount={selectedMessageIds.size}
                onSelectAll={handleSelectAll}
                onCancelSelection={handleCancelSelection}
                availableActions={availableActions}
                onActionPress={handleHeaderActionPress}
              />
            )}

            {/* Search Bar */}
            {!isSelectionMode && isSearchFocused && (
              <View className='px-4 pt-4 pb-2' style={{ backgroundColor: COLORS.bottomSheetBg }}>
                <SearchBar
                  value={searchText}
                  handleValueChange={handleSearchChange}
                  onFocus={handleSearchFocus}
                  onCancel={handleSearchCancel}
                  showCancelButton={isSearchFocused}
                  placeholder="Search this chat"
                />
              </View>
            )}

            {pinnedMessages.length > 0 && !isSearchFocused && (
              <PinnedMessages
                pinnedMessages={pinnedMessages}
                onMessagePress={handlePinnedMessagePress}
                onMessageLongPress={handlePinnedMessageLongPress}
                onSectionLongPress={handlePinnedSectionLongPress}
                onUnpin={handleUnpinMessage}
                currentUserId={currentUserId}
              />
            )}

            <View className="flex-1" style={{ backgroundColor: 'transparent', minHeight: 0 }}>
              {/* Show search results when search is active and has text */}
              {isSearchFocused && searchText.trim() ? (
                searchResults.length === 0 ? (
                  <SearchNoResultsState />
                ) : (
                  <FlashList
                    data={searchResults}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                      <SearchResultItem
                        message={item}
                        searchTerm={searchText}
                        currentUserId={currentUserId}
                        onPress={handleSearchResultPress}
                      />
                    )}
                    contentContainerStyle={{ paddingVertical: 8 }}
                  />
                )
              ) : isLoadingMessages ? (
                <MessagesSkeleton count={5} />
              ) : messages.length === 0 ? (
                <MessagesEmptyState />
              ) : (
                <MessagesList
                  ref={listRef}
                  data={messages}
                  keyExtractor={item => item.id}
                  {...(Platform.OS === 'android' && { drawDistance: 600 })}
                  viewabilityConfig={{
                    itemVisiblePercentThreshold: 50
                  }}
                  isTyping={typingStatus[chatId]?.isTyping}
                  typingUserAvatar={typingStatus[chatId]?.userAvatar}
                  typingUserName={typingStatus[chatId]?.userName}
                  isGroupChat={isGroupChat}
                  onContentSizeChange={() => {
                    if (messages.length > 0 && listRef.current && !initialScrollDoneRef.current[chatId]) {
                      setTimeout(() => {
                        try {
                          listRef.current?.scrollToEnd({ animated: false });
                          hasScrolledToBottomRef.current[chatId] = true;
                          initialScrollDoneRef.current[chatId] = true;
                          lastMessageCountRef.current[chatId] = messages.length;
                        } catch (_) {
                          // ignore
                        }
                      }, 50);
                    }
                  }}
                  onScroll={(event) => {
                    // Track if user is near the bottom of the list
                    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
                    const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;

                    // Consider "near bottom" if within 100 pixels from the bottom
                    isNearBottomRef.current = distanceFromBottom < 100;

                    // Show/hide floating scroll-to-bottom button only when crossing threshold
                    const show = distanceFromBottom >= 100;
                    if (show !== showScrollToBottomButtonRef.current) {
                      showScrollToBottomButtonRef.current = show;
                      setShowScrollToBottomButton(show);
                      scrollButtonOpacity.value = withTiming(show ? 1 : 0, { duration: 200 });
                    }
                  }}
                  scrollEventThrottle={16}
                  onLayout={() => {
                    if (
                      messages.length > 0 &&
                      !initialScrollDoneRef.current[chatId] &&
                      isNearBottomRef.current
                    ) {
                      requestAnimationFrame(() => {
                        if (!isNearBottomRef.current) return;
                        if (listRef.current && messages.length > 0) {
                          try {
                            // Scroll to bottom without animation for instant positioning
                            listRef.current.scrollToIndex({
                              index: Math.max(messages.length - 1, 0),
                              animated: false,
                              viewOffset: 0,
                              viewPosition: 1
                            });
                            hasScrolledToBottomRef.current[chatId] = true;
                            initialScrollDoneRef.current[chatId] = true;
                            lastMessageCountRef.current[chatId] = messages.length;
                          } catch (error) {
                            // Fallback to scrollToEnd
                            try {
                              listRef.current.scrollToEnd({ animated: false });
                              hasScrolledToBottomRef.current[chatId] = true;
                              initialScrollDoneRef.current[chatId] = true;
                              lastMessageCountRef.current[chatId] = messages.length;
                            } catch (fallbackError) {
                            }
                          }
                        }
                      });
                    }
                  }}
                  renderItem={({ item }) => {
                    const msg = item as ReduxMessage;

                    /* Date separator */
                    if ('type' in item && item.type === 'date') {
                      return <DateSeparator date={item.dateSeparator} />;
                    }

                    /* Deleted message */
                    if (msg.isDeleted) {
                      const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      });

                      return (
                        <MessageRowWrapper>
                          <MessageBubble
                            text={msg.isSent ? '' : ''}
                            timestamp={timeStr}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            isEdited={false}
                            isDeleted={true}
                            onPress={(event) => handleMessagePress(msg, event)}
                            onLongPress={(event) => handleMessageLongPress(msg, event)}
                            reactions={msg.reactions}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedMessageIds.has(msg.id)}
                            onSelectPress={() => handleMessageSelect(msg.id)}
                            isHighlighted={highlightedMessageId === msg.id}
                            isGroupChat={isGroupChat}
                            senderAvatar={msg.senderAvatar}
                            senderName={msg.senderName}
                            senderId={msg.senderId}
                            onAvatarPress={handleAvatarPress}
                            reactionsEnabled={reactionsEnabled}
                            onDoubleTap={() => handleDoubleTapReact(msg)}
                            mentions={msg.mentions}
                          />
                        </MessageRowWrapper>
                      );
                    }
                    if (msg.type === 'forwarded') {
                      return (
                        <MessageRowWrapper>
                          <ForwardedMessage
                            senderName={msg.senderName}
                            senderAvatar={msg.senderAvatar}
                            content={msg.content}
                            timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                            isRead={msg.isRead}
                          />
                        </MessageRowWrapper>
                      );
                    }

                    /* Audio message */
                    const isAudioMessage = msg.type === 'audio' || (msg.attachments && msg.attachments.length > 0 && msg.attachments[0].type === 'AUDIO');
                    if (isAudioMessage && (msg.fileUrl || (msg.attachments?.[0] as any)?.url)) {
                      const audioUrl = msg.fileUrl || (msg.attachments?.[0] as any)?.url;
                      const attachment = msg.attachments?.[0] as any;
                      const audioDuration = msg.metadata?.duration ||
                        attachment?.duration_seconds ||
                        attachment?.duration ||
                        0;
                      const isPlaying = playingAudioMessageId === msg.id;
                      const playableAudioUrl = cachedAudioPaths.get(msg.id) || audioUrl;

                      return (
                        <MessageRowWrapper>
                          <AudioMessageBubble
                            audioUrl={playableAudioUrl}
                            duration={audioDuration}
                            timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            uploadProgress={msg.uploadProgress}
                            isEdited={msg.isEdited}
                            onPress={(event) => handleMessagePress(msg, event)}
                            onLongPress={(event) => handleMessageLongPress(msg, event)}
                            onAudioPress={async () => {
                              if (playingAudioMessageId === msg.id) {
                                const playerRef = audioPlayerRefs.current.get(msg.id);
                                if (playerRef) {
                                  try {
                                    await playerRef.stopPlayer();
                                    setPlayingAudioMessageId(null);
                                    console.log('✅ Stopped audio:', msg.id);
                                  } catch (error) {
                                    console.error('❌ Error stopping audio:', error);
                                  }
                                }
                                return;
                              }

                              if (playingAudioMessageId) {
                                const currentPlayerRef = audioPlayerRefs.current.get(playingAudioMessageId);
                                if (currentPlayerRef) {
                                  try {
                                    await currentPlayerRef.stopPlayer();
                                    console.log('✅ Stopped previous audio:', playingAudioMessageId);
                                  } catch (error) {
                                    console.error('❌ Error stopping previous audio:', error);
                                  }
                                }
                              }

                              const isRemote = audioUrl && (audioUrl.startsWith('http://') || audioUrl.startsWith('https://'));
                              const hasCachedPath = cachedAudioPaths.has(msg.id);

                              if (isRemote && !hasCachedPath) {
                                try {
                                  console.log('📥 Downloading audio before playback...');
                                  await downloadAndCacheAudio(audioUrl, msg.id);
                                  console.log('✅ Audio downloaded, ready for playback');

                                  await new Promise(resolve => setTimeout(resolve, 300));
                                } catch (error: any) {
                                  console.error('❌ Error downloading audio:', error);
                                  const errorMsg = error.message?.includes('404')
                                    ? 'This audio message is no longer available.'
                                    : 'Failed to download audio. Please check your connection and try again.';
                                  Alert.alert('Download Error', errorMsg);
                                  return;
                                }
                              }

                              // Now try to play
                              const playerRef = audioPlayerRefs.current.get(msg.id);
                              if (!playerRef) {
                                console.error('❌ No player ref found for message:', msg.id);
                                Alert.alert('Error', 'Audio player not ready. Please try again.');
                                return;
                              }

                              try {
                                console.log('▶️ Starting playback for message:', msg.id);
                                console.log('▶️ Audio URL:', playableAudioUrl);
                                console.log('▶️ Platform:', Platform.OS);
                                console.log('▶️ Player ref exists:', !!playerRef);

                                await playerRef.startPlayer();
                                setPlayingAudioMessageId(msg.id);
                                console.log('✅ Audio playing:', msg.id);
                              } catch (error: any) {
                                console.error('❌ Error starting audio:', error);
                                console.error('❌ Error details:', {
                                  message: error.message,
                                  stack: error.stack,
                                  audioUrl: playableAudioUrl,
                                  messageId: msg.id,
                                  platform: Platform.OS,
                                });

                                // Clear the cached path so it can be re-downloaded
                                setCachedAudioPaths(prev => {
                                  const newMap = new Map(prev);
                                  newMap.delete(msg.id);
                                  return newMap;
                                });

                                Alert.alert(
                                  'Playback Error',
                                  'Unable to play this audio message. Please try again.',
                                  [
                                    { text: 'OK', style: 'cancel' }
                                  ]
                                );
                              }
                            }}
                            isPlaying={isPlaying}
                            messageId={msg.id}
                            onWaveformRef={(ref) => {
                              if (ref) {
                                audioPlayerRefs.current.set(msg.id, ref);
                              }
                            }}
                            onDoubleTap={() => handleDoubleTapReact(msg)}
                            onPlayerStateChange={(state) => {
                              console.log('🎵 Audio player state changed:', state, 'for message:', msg.id);
                              if (state === PlayerState.stopped && playingAudioMessageId === msg.id) {
                                setPlayingAudioMessageId(null);
                              }
                            }}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedMessageIds.has(msg.id)}
                            onSelectPress={() => handleMessageSelect(msg.id)}
                            isHighlighted={highlightedMessageId === msg.id}
                            isGroupChat={isGroupChat}
                            senderAvatar={msg.senderAvatar}
                            senderName={msg.senderName}
                            senderId={msg.senderId}
                            onAvatarPress={handleAvatarPress}
                            reactions={msg.reactions}
                            reactionsEnabled={reactionsEnabled}
                          />
                        </MessageRowWrapper>
                      );
                    }

                    /* Media message */
                    const displayMediaItemsEarly = getDisplayMediaItems(msg);
                    if (displayMediaItemsEarly && displayMediaItemsEarly.length > 0) {
                      return (
                        <MessageRowWrapper>
                          <MediaMessageBubble
                            mediaItems={displayMediaItemsEarly}
                            caption={msg.content}
                            mentions={msg.mentions}
                            timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            uploadProgress={msg.uploadProgress}
                            isEdited={msg.isEdited}
                            reactions={msg.reactions}
                            onPress={(event) => handleMessagePress(msg, event)}
                            onLongPress={(event) => handleMessageLongPress(msg, event)}
                            onMediaPress={(_, index) => handleChatMediaPress(displayMediaItemsEarly, index, msg.isSent)}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedMessageIds.has(msg.id)}
                            onSelectPress={() => handleMessageSelect(msg.id)}
                            isHighlighted={highlightedMessageId === msg.id}
                            isGroupChat={isGroupChat}
                            senderAvatar={msg.senderAvatar}
                            senderName={msg.senderName}
                            senderId={msg.senderId}
                            onAvatarPress={handleAvatarPress}
                            reactionsEnabled={reactionsEnabled}
                            onDoubleTap={() => handleDoubleTapReact(msg)}
                            isDownloading={!msg.isSent && downloadingMessageIds.includes(msg.id)}
                          />
                        </MessageRowWrapper>
                      );
                    }

                    /* Forwarded message */


                    /* File message */
                    const hasFileContent = msg.fileName || msg.fileUrl || msg.mediaUrl || (msg.attachments?.[0] as any)?.url;
                    const isFileMessage = (msg.type === 'file' && !!hasFileContent) || (msg.attachments && msg.attachments.length > 0 && msg.attachments[0].type === 'FILE');
                    if (isFileMessage && hasFileContent) {
                      const firstAtt = msg.attachments?.[0] as any;
                      const fileUrl = firstAtt?.url ?? msg.fileUrl ?? msg.mediaUrl ?? (msg.attachments?.[0] as any)?.url;
                      const fileName = msg.fileName || (fileUrl ? fileUrl.split('/').pop() || 'Unknown File' : 'Unknown File');
                      const fileBubbleProps = {
                        fileName,
                        fileUrl,
                        fileSize: msg.fileSize,
                        fileType: fileName ? fileName.split('.').pop()?.toUpperCase() : undefined,
                        timestamp: new Date(msg.timestamp).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        }),
                        isSent: msg.isSent || false,
                        isRead: msg.isRead,
                        status: msg.status,
                        isEdited: msg.isEdited,
                        onPress: (event: any) => handleMessagePress(msg, event),
                        onLongPress: (event: any) => handleMessageLongPress(msg, event),
                        isSelectionMode,
                        isSelected: selectedMessageIds.has(msg.id),
                        onSelectPress: () => handleMessageSelect(msg.id),
                        isHighlighted: highlightedMessageId === msg.id,
                        isGroupChat,
                        senderAvatar: msg.senderAvatar,
                        senderName: msg.senderName,
                        senderId: msg.senderId,
                        onAvatarPress: handleAvatarPress,
                        onDoubleTap: () => handleDoubleTapReact(msg),
                        reactions: msg.reactions,
                        reactionsEnabled,
                        caption: msg.content,
                        isDownloading: !msg.isSent && downloadingMessageIds.includes(msg.id),
                      };
                      return (
                        <MessageRowWrapper>
                          <FileMessageBubble
                            {...fileBubbleProps}
                            onFilePress={() => handleFileMessagePress(msg)}
                          />
                        </MessageRowWrapper>
                      );
                    }

                    /* Audio message */
                    const isAudioMessageSecond = msg.type === 'audio' || (msg.attachments && msg.attachments.length > 0 && msg.attachments[0].type === 'AUDIO');
                    if (isAudioMessageSecond && (msg.fileUrl || (msg.attachments?.[0] as any)?.url)) {
                      const audioUrlSecond = msg.fileUrl || (msg.attachments?.[0] as any)?.url;
                      const attachmentSecond = msg.attachments?.[0] as any;
                      const audioDurationSecond = msg.metadata?.duration ||
                        attachmentSecond?.duration_seconds ||
                        attachmentSecond?.duration ||
                        0;
                      const isPlayingSecond = playingAudioMessageId === msg.id;
                      const playableAudioUrlSecond = cachedAudioPaths.get(msg.id) || audioUrlSecond;
                      return (
                        <MessageRowWrapper>
                          <AudioMessageBubble
                            audioUrl={playableAudioUrlSecond}
                            duration={audioDurationSecond}
                            timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            uploadProgress={msg.uploadProgress}
                            isEdited={msg.isEdited}
                            onPress={(event) => handleMessagePress(msg, event)}
                            onLongPress={(event) => handleMessageLongPress(msg, event)}
                            onAudioPress={async () => {
                              if (playingAudioMessageId === msg.id) {
                                const playerRef = audioPlayerRefs.current.get(msg.id);
                                if (playerRef) {
                                  try {
                                    await playerRef.stopPlayer();
                                    setPlayingAudioMessageId(null);
                                  } catch (error) {
                                    console.error('Error stopping audio:', error);
                                  }
                                }
                                return;
                              }
                              if (playingAudioMessageId) {
                                const currentPlayerRef = audioPlayerRefs.current.get(playingAudioMessageId);
                                if (currentPlayerRef) {
                                  try {
                                    await currentPlayerRef.stopPlayer();
                                  } catch (error) {
                                    console.error('Error stopping previous audio:', error);
                                  }
                                }
                              }
                              const isRemoteSecond = audioUrlSecond && (audioUrlSecond.startsWith('http://') || audioUrlSecond.startsWith('https://'));
                              const hasCachedPathSecond = cachedAudioPaths.has(msg.id);
                              if (isRemoteSecond && !hasCachedPathSecond) {
                                try {
                                  await downloadAndCacheAudio(audioUrlSecond, msg.id);
                                  await new Promise(resolve => setTimeout(resolve, 300));
                                } catch (error: any) {
                                  console.error('Error downloading audio:', error);
                                  const errorMsg = error.message?.includes('404')
                                    ? 'This audio message is no longer available.'
                                    : 'Failed to download audio. Please check your connection and try again.';
                                  Alert.alert('Download Error', errorMsg);
                                  return;
                                }
                              }
                              const playerRef = audioPlayerRefs.current.get(msg.id);
                              if (!playerRef) {
                                Alert.alert('Error', 'Audio player not ready. Please try again.');
                                return;
                              }
                              try {
                                await playerRef.startPlayer();
                                setPlayingAudioMessageId(msg.id);
                              } catch (error: any) {
                                console.error('Error starting audio:', error);
                                setCachedAudioPaths(prev => {
                                  const newMap = new Map(prev);
                                  newMap.delete(msg.id);
                                  return newMap;
                                });
                                Alert.alert('Playback Error', 'Unable to play this audio message. Please try again.', [{ text: 'OK', style: 'cancel' }]);
                              }
                            }}
                            isPlaying={isPlayingSecond}
                            messageId={msg.id}
                            onWaveformRef={(ref) => {
                              if (ref) audioPlayerRefs.current.set(msg.id, ref);
                            }}
                            onDoubleTap={() => handleDoubleTapReact(msg)}
                            onPlayerStateChange={(state) => {
                              if (state === PlayerState.stopped && playingAudioMessageId === msg.id) {
                                setPlayingAudioMessageId(null);
                              }
                            }}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedMessageIds.has(msg.id)}
                            onSelectPress={() => handleMessageSelect(msg.id)}
                            isHighlighted={highlightedMessageId === msg.id}
                            isGroupChat={isGroupChat}
                            senderAvatar={msg.senderAvatar}
                            senderName={msg.senderName}
                            senderId={msg.senderId}
                            onAvatarPress={handleAvatarPress}
                            reactions={msg.reactions}
                            reactionsEnabled={reactionsEnabled}
                          />
                        </MessageRowWrapper>
                      );
                    }

                    /* Media message */
                    const displayMediaItems = getDisplayMediaItems(msg);
                    if (displayMediaItems && displayMediaItems.length > 0) {
                      const timeStrMedia = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      });
                      return (
                        <MessageRowWrapper>
                          <MediaMessageBubble
                            mediaItems={displayMediaItems}
                            caption={msg.content}
                            mentions={msg.mentions}
                            timestamp={timeStrMedia}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            uploadProgress={msg.uploadProgress}
                            isEdited={msg.isEdited}
                            reactions={msg.reactions}
                            onPress={(event) => handleMessagePress(msg, event)}
                            onLongPress={(event) => handleMessageLongPress(msg, event)}
                            onMediaPress={(_, index) => handleChatMediaPress(displayMediaItems, index, msg.isSent)}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedMessageIds.has(msg.id)}
                            onSelectPress={() => handleMessageSelect(msg.id)}
                            isHighlighted={highlightedMessageId === msg.id}
                            isGroupChat={isGroupChat}
                            senderAvatar={msg.senderAvatar}
                            senderName={msg.senderName}
                            senderId={msg.senderId}
                            onAvatarPress={handleAvatarPress}
                            reactionsEnabled={reactionsEnabled}
                            onDoubleTap={() => handleDoubleTapReact(msg)}
                            isDownloading={!msg.isSent && downloadingMessageIds.includes(msg.id)}
                          />
                        </MessageRowWrapper>
                      );
                    }

                    /* Reply message */
                    const repliedMessage = msg.replyTo
                      ? messages.find((m): m is ReduxMessage =>
                        'id' in m && m.id === msg.replyTo
                      )
                      : undefined;

                    if (msg.type === 'transaction') {
                      const tx = msg.metadata?.transaction;
                      const transactionMetadata = tx?.amount != null && tx?.asset
                        ? { amount: String(tx.amount), asset: String(tx.asset).toUpperCase() }
                        : undefined;
                      return (
                        <MessageRowWrapper>
                          <MessageBubble
                            text={msg.content}
                            timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            isEdited={msg.isEdited}
                            isDeleted={msg.isDeleted}
                            replyTo={msg.replyTo}
                            repliedMessage={getRepliedMessagePayload(repliedMessage)}
                            currentUserId={currentUserId}
                            onPress={(event) => handleMessagePress(msg, event)}
                            onLongPress={(event) => handleMessageLongPress(msg, event)}
                            onReplyPreviewPress={handleReplyPreviewPress}
                            onDoubleTap={() => handleDoubleTapReact(msg)}
                            reactions={msg.reactions}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedMessageIds.has(msg.id)}
                            onSelectPress={() => handleMessageSelect(msg.id)}
                            isHighlighted={highlightedMessageId === msg.id}
                            isGroupChat={isGroupChat}
                            senderAvatar={msg.senderAvatar}
                            senderName={msg.senderName}
                            senderId={msg.senderId}
                            onAvatarPress={handleAvatarPress}
                            reactionsEnabled={reactionsEnabled}
                            mentions={msg.mentions}
                            variant="transaction"
                            ctaLabel="Open Wallet"
                            onCtaPress={handleOpenWalletPress}
                            transactionMetadata={transactionMetadata}
                          />
                        </MessageRowWrapper>
                      );
                    }
                    /* Regular text message */
                    return (
                      <MessageRowWrapper>
                        <MessageBubble
                          text={msg.content}
                          timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true
                          })}
                          isSent={msg.isSent || false}
                          isRead={msg.isRead}
                          status={msg.status}
                          isEdited={msg.isEdited}
                          isDeleted={msg.isDeleted}
                          linkPreview={msg.linkPreview ? {
                            url: msg.linkPreview.url,
                            title: msg.linkPreview.title,
                            description: msg.linkPreview.description || '',
                            siteName: msg.linkPreview.siteName,
                            imageUrl: msg.linkPreview.imageUrl
                          } : undefined}
                          replyTo={msg.replyTo}
                          repliedMessage={getRepliedMessagePayload(repliedMessage)}
                          currentUserId={currentUserId}
                          onPress={(event) => handleMessagePress(msg, event)}
                          onLongPress={(event) => handleMessageLongPress(msg, event)}
                          onReplyPreviewPress={handleReplyPreviewPress}
                          onDoubleTap={() => handleDoubleTapReact(msg)}
                          reactions={msg.reactions}
                          isSelectionMode={isSelectionMode}
                          isSelected={selectedMessageIds.has(msg.id)}
                          onSelectPress={() => handleMessageSelect(msg.id)}
                          isHighlighted={highlightedMessageId === msg.id}
                          isGroupChat={isGroupChat}
                          senderAvatar={msg.senderAvatar}
                          senderName={msg.senderName}
                          senderId={msg.senderId}
                          onAvatarPress={handleAvatarPress}
                          reactionsEnabled={reactionsEnabled}
                          mentions={msg.mentions}
                        />
                      </MessageRowWrapper>
                    );
                  }}
                />
              )}
            </View>

            {isSelectionMode && (
              <SelectionActionBar
                onDelete={() => handleHeaderActionPress('delete')}
                onShare={handleSelectionShareMessage}
                onForward={handleSelectionForward}
              />
            )}
            {!isSelectionMode && canSendMessages && !isSearchFocused && (
              <View style={{ paddingBottom: keyboardVisible ? Platform.OS === 'ios' ? 60 : 20 : 0 }}>
                <MessageInputBar
                  onSend={handleSend}
                  onAttachmentPress={handleAttachmentPress}
                  onEmojiPress={handleEmojiPress}
                  onMicrophonePress={handleMicrophonePress}
                  recordingMode={recordingMode}
                  onRecordingModeToggle={handleRecordingModeToggle}
                  onRecordingStart={handleStartRecording}
                  onRecordingStop={handleStopRecording}
                  onRecordingCancel={handleCancelRecording}
                  onRecordingSend={handleSendRecording}
                  onRecordingLock={handleLockRecording}
                  onRecordingPause={handlePauseRecording}
                  onRecordingPlay={handlePlayRecording}
                  onPlaybackStateChange={handlePlaybackStateChange}
                  onStaticWaveformLoadState={handleStaticWaveformLoadState}
                  isRecording={isRecording}
                  isRecordingStarting={isRecordingStarting}
                  isRecordingLocked={isRecordingLocked}
                  isRecordingPaused={isRecordingPaused}
                  isPlayingAudio={isPlayingAudio}
                  recordingTime={recordingTime}
                  recordingPath={recordingPath}
                  maxRecordingDuration={maxRecordingDurationMs}
                  isRecordingStopped={isRecordingStopped}
                  staticWaveformRef={staticWaveformRef}
                  message={message}
                  setMessage={setMessage}
                  isEmojiPickerVisible={isEmojiPickerVisible}
                  setIsEmojiPickerVisible={setIsEmojiPickerVisible}
                  onEmojiSelect={handleEmojiSelect}
                  onCloseEmojiPicker={handleCloseEmojiPicker}
                  isForwarding={false}
                  isEditing={!!editingMessage}
                  editingMessageId={editingMessage?.id}
                  originalMessage={editingMessage?.content}
                  onSaveEdit={handleSaveEdit}
                  onCancelEdit={handleCancelEdit}
                  isReplying={!!replyingToMessage}
                  replyingToMessage={replyingToMessageProp}
                  onCancelReply={handleCancelReply}
                  onTypingChange={(isTyping) => {
                    sendTypingIndicator(chatId, isTyping, currentUserInfo);
                  }}
                  chatId={chatId}
                  isGroupChat={isGroupChat}
                  groupMembers={groupMembersForMention
                    .filter((m) => String(m.user_id) !== String(currentUserId))
                    .map((m) => ({ user_id: m.user_id, username: m.username ?? '', name: m.name }))}
                  messagesLoaded={!isLoadingMessages}
                  canSendVoice={canSendVoice}
                  canSendVideoMessage={canSendVideoMessage}
                  sendDisabledDueToSlowMode={sendDisabledDueToSlowMode}
                  slowModeCooldownRemainingSeconds={slowModeCooldownRemainingSeconds}
                />
                {messages.length > 0 && !isSearchFocused && (
                  <Animated.View
                    style={[
                      {
                        position: 'absolute',
                        bottom: Platform.OS === 'ios' ? 80 : 90,
                        right: 11,
                        width: 38,
                        height: 38,
                        borderRadius: 22,
                        backgroundColor: COLORS.bottomSheetBg,
                        alignItems: 'center',
                        justifyContent: 'center',
                      },
                      scrollToBottomButtonStyle,
                    ]}
                    pointerEvents={showScrollToBottomButton ? 'auto' : 'none'}
                  >
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => listRef.current?.scrollToEnd({ animated: true })}
                      style={{
                        width: '100%',
                        height: '100%',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                        <ArrowDownIcon width={14} height={14} color={COLORS.white} />
                        <View style={{ marginTop: -6 }}>
                          <ArrowDownIcon width={14} height={14} color={COLORS.white} />
                        </View>
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                )}
              </View>
            )}
            {!isSelectionMode && !canSendMessages && isGroupChat && (
              <SendRestrictedNotice />
            )}
          </View>
        </KeyboardAvoidingView>
      </View>

      <EmojiOverlay
        state={message}
        setState={setMessage}
        visible={isEmojiPickerVisible}
        onClose={handleCloseEmojiPicker}
        onSelect={handleEmojiSelect}
      />

      <MessageReactionBar
        visible={reactionBarVisible}
        onSelect={handleReactionSelect}
        onClose={() => {
          setReactionBarVisible(false);
          setReactionBarPosition(undefined);
        }}
        position={reactionBarPosition}
        from={from}
        allowedReactions={groupPermissions?.reactions?.allowed_reactions}
        reactionsMode={groupPermissions?.reactions?.mode ?? (groupPermissions?.reactions as any)?.reactions_mode}
      />

      <MessageContextMenu
        visible={contextMenuVisible}
        onClose={handleContextMenuClose}
        onSelect={handleContextMenuAction}
        position={contextMenuPosition}
        isSent={selectedMessage?.isSent || false}
        from={from}
        isDeleted={selectedMessage?.isDeleted || false}
        isGroupChat={isGroupChat}
        readReceiptCount={selectedMessage?.readReceipts?.length || 0}
        canPinMessages={canPinMessages}
        canEdit={
          !!(selectedMessage?.isSent && selectedMessage?.timestamp != null && Date.now() - selectedMessage.timestamp <= EDIT_MESSAGE_WINDOW_MS)
        }
      />

      <MessageLongPressOverlay
        visible={longPressOverlayVisible}
        onClose={() => {
          setLongPressOverlayVisible(false);
          setSelectedMessage(null);
          setLongPressOverlayShowPinOptions(false);
          setLongPressOverlayShowSeenBy(false);
        }}
        messagePreview={selectedMessage ? renderLongPressMessagePreview(selectedMessage) : null}
        onReactionSelect={handleReactionSelect}
        onContextAction={(action: ContextAction) => handleContextMenuAction(action)}
        allowedReactions={groupPermissions?.reactions?.allowed_reactions}
        reactionsMode={groupPermissions?.reactions?.mode ?? (groupPermissions?.reactions as any)?.reactions_mode}
        isSent={selectedMessage?.isSent || false}
        isDeleted={selectedMessage?.isDeleted || false}
        isGroupChat={isGroupChat}
        readReceiptCount={selectedMessage?.readReceipts?.length || 0}
        canPinMessages={canPinMessages}
        canEdit={
          !!(selectedMessage?.isSent && selectedMessage?.timestamp != null && Date.now() - selectedMessage.timestamp <= EDIT_MESSAGE_WINDOW_MS)
        }
        showPinOptions={longPressOverlayShowPinOptions}
        onPinForMe={handlePinForMe}
        onPinForBoth={
          messageToPin?.senderId === currentUserId ? handlePinForBoth : undefined
        }
        otherUserName={
          messageToPin?.senderId === currentUserId
            ? (isGroupChat ? 'everyone' : chatData.name)
            : undefined
        }
        showSeenBy={longPressOverlayShowSeenBy}
        onSeenByBack={() => setLongPressOverlayShowSeenBy(false)}
        readReceipts={selectedMessage?.readReceipts || []}
        senderId={selectedMessage?.senderId}
      />

      <DeleteMessageModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setMessageToDelete(null);
          setSelectedMessage(null);
        }}
        onDeleteForMe={() => {
          setDeleteModalVisible(false);
          setContextMenuVisible(false);
          setSelectedMessage(null);

          if (messageToDelete) {
            handleDeleteForMe(messageToDelete.id);
          }
          setMessageToDelete(null);
        }}
        onDeleteForEveryone={() => {
          // Close modal instantly
          setDeleteModalVisible(false);
          setContextMenuVisible(false);
          setSelectedMessage(null);

          // Then trigger delete (which will optimistically update UI)
          if (messageToDelete) {
            handleDeleteForEveryone(messageToDelete.id);
          }
          setMessageToDelete(null);
        }}
        otherUserName={chatData.name}
        isGroupChat={isGroupChat}
      />

      <ChatMediaViewerModal
        visible={chatMediaViewerVisible}
        onClose={() => setChatMediaViewerVisible(false)}
        items={chatMediaViewerItems}
        initialIndex={chatMediaViewerInitialIndex}
        onIndexChange={setChatMediaViewerInitialIndex}
      />

      <ImageView
        images={imageViewingImages}
        imageIndex={imageViewingIndex}
        visible={imageViewingVisible}
        onRequestClose={() => setImageViewingVisible(false)}
        FooterComponent={ImageViewFooter}
      />
      {openingDocument && <LoadingModal />}

      {/* Delete confirmation modal for selected messages */}
      <DeleteMessageModal
        visible={deleteSelectionModalVisible}
        onClose={() => {
          setDeleteSelectionModalVisible(false);
        }}
        onDeleteForMe={() => {
          setDeleteSelectionModalVisible(false);
          handleDeleteSelectedMessages();
          handleCancelSelection();
        }}
        onDeleteForEveryone={showDeleteForEveryoneForSelection ? () => {
          setDeleteSelectionModalVisible(false);
          handleCancelSelection();
          handleDeleteSelectedForEveryone();
        } : undefined}
        isSelectionMode={true}
        selectedCount={selectedMessageIds.size}
        isGroupChat={isGroupChat}
      />

      <PinMessageModal
        visible={pinModalVisible}
        onClose={() => {
          setPinModalVisible(false);
          setMessageToPin(null);
          setPinModalPosition(undefined);
          handleCancelSelection();
        }}
        onPinForMe={handlePinForMe}
        onPinForBoth={messageToPin?.senderId === currentUserId ? handlePinForBoth : undefined}
        otherUserName={messageToPin?.senderId === currentUserId ? (isGroupChat ? 'everyone' : chatData.name) : undefined}
        position={pinModalPosition}
        from={from}
      />

      <PinnedMessagesModal
        visible={pinnedMessagesModalVisible}
        onClose={() => setPinnedMessagesModalVisible(false)}
        pinnedMessages={pinnedMessages}
        onMessagePress={handlePinnedMessagePress}
        onUnpinAll={handleUnpinAll}
        onUnpinMessage={handleUnpinMessage}
        currentUserId={currentUserId}
      />

      <ReportMessageModal
        visible={reportModalVisible}
        onClose={() => {
          setReportModalVisible(false);
          setMessageToReport(null);
        }}
        message={messageToReport}
        currentUserId={currentUserId}
        onReportCategorySelect={async (category, subcategory) => {
          if (!messageToReport) return;

          try {
            await reportMessage(chatId, messageToReport.id, category, subcategory);
            // Show success alert
            Alert.alert(
              'Message Reported',
              'The message has been reported successfully.',
              [{
                text: 'OK', onPress: () => {
                  setReportModalVisible(false);
                  setMessageToReport(null);
                }
              }]
            );
          } catch (error: any) {
            console.error('❌ Failed to report message:', error);

            // Show error alert
            Alert.alert(
              'Error',
              'Failed to report the message. Please try again.',
              [{ text: 'OK' }]
            );
            // Don't close modal on error so user can try again
          }
        }}
      />

      <ReadReceiptsModal
        visible={readReceiptsModalVisible}
        onClose={() => {
          setReadReceiptsModalVisible(false);
          setMessageForReadReceipts(null);
          setReadReceiptsModalPosition(undefined);
        }}
        readReceipts={messageForReadReceipts?.readReceipts || []}
        senderId={messageForReadReceipts?.senderId}
        position={readReceiptsModalPosition}
        from={from}
      />
      {
        galleryVisible && (
          <MediaPicker
            visible={galleryVisible}
            bottomSheetRef={bottomSheetRef}
            onClose={() => {
              bottomSheetRef.current?.close()
              setGalleryVisible(false)
            }}
            onSelect={handleGallerySelect}
            onSelectFiles={handleFileSelect}
            maxSelection={3}
            allowMultiple={true}
            mediaType="mixed"
            chatId={chatId ?? undefined}
            chatName={chatData.name}
            unreadCount={chatData.unreadCount}
            canSendPhotos={canSendPhotos}
            canSendVideos={canSendVideos}
            canSendFiles={canSendFiles}
            isGroupChat={isGroupChat}
            groupMembers={
              isGroupChat
                ? groupMembersForMention
                    .filter((m) => String(m.user_id) !== String(currentUserId))
                    .map((m) => ({ user_id: m.user_id, username: m.username ?? '', name: m.name }))
                : undefined
            }
          />
        )
      }


      {/* More Menu Modal */}
      <MoreMenuModal
        visible={moreMenuVisible}
        onClose={handleMoreMenuClose}
        onSelect={handleMoreMenuSelect}
        position={moreMenuPosition}
        isGroupChat={isGroupChat}
        isOwnerOrAdmin={isOwnerOrAdmin}
        autoDeleteSubtitle={durationApiToDisplayLabel(autoDeleteSettings?.duration)}
      />

      {/* Mute Duration Modal */}
      <MuteDurationModal
        visible={muteModalVisible}
        onClose={handleMuteModalClose}
        onSelect={handleMuteOptionSelect}
      />

      {/* Custom Date/Time Picker */}
      {!muteModalVisible && (
        <CustomDateTimePicker
          visible={isDateTimePickerVisible}
          onClose={handleDateTimePickerClose}
          onConfirm={handleDateTimeConfirm}
        />
      )}

      {/* Clear Messages Confirmation Modal */}
      <ClearMessagesModal
        visible={clearMessagesModalVisible}
        onClose={() => setClearMessagesModalVisible(false)}
        onConfirm={handleClearMessages}
        displayName={chatData?.name || 'User'}
      />

      {/* Secret Chat Confirmation Modal */}
      <GeneralModal
        isOpen={secretChatModalVisible}
        setIsOpen={setSecretChatModalVisible}
        title={`Are you sure you want to\nstart a secret chat with\n${chatData?.name || 'User'}?`}
        cancelText="Cancel"
        confirmText="Start"
        onCancel={() => setSecretChatModalVisible(false)}
        onConfirm={() => setSecretChatModalVisible(false)}
        confirmButtonColor="#FFFFFF"
      />

      {/* Auto-Delete Modal */}
      <AutoDeleteModal
        visible={autoDeleteModalVisible}
        onClose={() => setAutoDeleteModalVisible(false)}
        selectedValue={selectedAutoDelete}
        onSelect={handleAutoDelete}
        containerStyle={{ height: '65%' }}
      />

      {/* Leave Group Modal */}
      <GeneralModal
        isOpen={leaveGroupModalVisible}
        setIsOpen={setLeaveGroupModalVisible}
        title="Leave Group"
        cancelText="Cancel"
        confirmText="Leave"
        onCancel={() => setLeaveGroupModalVisible(false)}
        onConfirm={handleLeaveGroup}
      />

      {/* Delete Group Modal */}
      <GeneralModal
        isOpen={deleteGroupModalVisible}
        setIsOpen={setDeleteGroupModalVisible}
        title="Delete Group"
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteGroupModalVisible(false)}
        onConfirm={handleDeleteGroup}
      />

    </SafeAreaView>
  );
}

export default MessagesScreen;