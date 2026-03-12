import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { View, TouchableOpacity, Vibration, Platform, StyleSheet, Keyboard, Alert, RefreshControl, Image, ActivityIndicator, SectionList } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { ChatListItem } from 'components/chat/organisms/chat-list-item';
import { ChatsHeader } from 'components/chat/organisms/chats-header';
import { ChatContextMenu } from 'components/chat/molecules/chat-context-menu';
import { DeleteChatConfirmation } from 'components/chat/molecules/delete-chat-confirmation';
import { GlobalMessageSearchRow } from 'components/chat/molecules/global-message-search-row';
import { MediaData } from './search/screens/SearchResults';
import { LeaveGroupConfirmation } from 'components/chat/molecules/leave-group-confirmation';
import { LinkContextMenu } from 'components/chat/molecules/link-context-menu';
import { ForwardScreen } from 'components/chat/organisms/forward-screen';
import { useShareableContacts } from 'hooks/useShareableContacts';
import { COLORS } from 'lib/colors';
import Clipboard from '@react-native-clipboard/clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ChatsStackScreenProps } from 'types/navigation';
import { navigationRef } from 'lib/utils/navigation';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';

import { type ChatItem } from './dummy-data';
import SearchBar from "components/ui/search-bar";
import { useDispatch } from 'react-redux';
import { useChat } from 'hooks/useChat';
import { updateGroupPermissions } from 'store/redux/chatSlice';
import { useLoadChats } from 'hooks/useLoadChats';
import { parseUTCTimestamp } from 'lib/utils/date';
import type { Message } from 'store/redux/chatSlice';
import { deleteChatFromMyList, getChats, muteChat, pinChat, unmuteChat, unpinChat, bulkPinChats, bulkUnpinChats, markChatAsUnread, searchMessages, type GlobalMessageSearchResult } from 'services/chat/chats';
import { leaveGroup, deleteGroup, getGroupReactionSettings } from 'services/chat/groups';
import { markAllMessagesAsRead, markMessageAsDelivered } from 'services/chat/read-receipts';
import { ChatListSkeleton } from 'components/chat/organisms/chat-list-skeleton';
import useUser from 'store/user';
import { type Chat } from 'store/redux/chatSlice';
import { ChatFilters, ChatFilterType } from 'components/chat/molecules/chat-filters';
import { VoiceChat } from 'components/chat/organisms/voice-item-list';
import { ShowVoiceMessage } from 'components/chat/molecules/showing-voice-msg';
import { useVoicePlayer } from 'hooks/useVoicePlayer';
import { LinkContent } from 'components/chat/organisms/links-content';
import { HapticTouchMenu } from 'components/chat/molecules/haptic-touch-menu';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { CopiedToast } from 'components/chat/molecules/copied-toast';
import { BottomSelectionBar } from 'components/chat/molecules/bottom-selection-bar';
import SocialMediaModal from 'components/chat/molecules/social-media-modal';
import { ForwardActionSheet } from 'components/chat/organisms/forward-sheet-modal';
import { VoiceContent } from 'components/chat/organisms/voice-content';
import { FileResult, FilesSearchResults } from 'components/chat/organisms/files-search-results';
import SmallLoadingModal from 'components/modals/SmallLoading';
import { bulkDeleteGroups, chatWebSocket } from 'services/chat';
import { getProfileContentWithCache, getProfileContentGroupWithCache } from 'services/chat/profile-content';
import { showCopiedToast, showSuccessToast } from 'lib/utils/toast';
import ReactNativeBiometrics from 'react-native-biometrics';
import type { LinkItem } from './dummy-data';

function ChatsScreen({ navigation }: ChatsStackScreenProps<'Chats'>) {
  const insets = useSafeAreaInsets();
  const user = useUser(state => state.user);
  const currentUserId = user?.user_id || user?.id || null;
  const {
    chats,
    chatsList,
    setChats,
    setLoadingChats,
    isLoadingChats,
    updateChat,
    addChat,
    removeChat,
    isWebSocketConnected,
    subscribeToWebSocket,
    getPresenceViaWebSocket,
    typingStatus,
    setTypingStatus,
    clearTypingStatus,
    getChatMessages,
    addMessage,
    updateMessage
  } = useChat();

  const dispatch = useDispatch();
  const { loadChats } = useLoadChats();

  const hasAttemptedLoadRef = useRef(false);

  const [searchText, setSearchText] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeSearchTab, setActiveSearchTab] = useState<'chats' | 'media' | 'links' | 'voice' | 'files'>('chats');
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  const [isContextMenuVisible, setIsContextMenuVisible] = useState(false);
  const [isDeleteConfirmationVisible, setIsDeleteConfirmationVisible] = useState(false);
  const [isLeaveGroupConfirmationVisible, setIsLeaveGroupConfirmationVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number; width: number } | null>(null);
  const [linkContextMenuVisible, setLinkContextMenuVisible] = useState(false);
  const [linkContextMenuPosition, setLinkContextMenuPosition] = useState<{ x: number; y: number; width: number } | null>(null);
  const [isLinkSelectionMode, setIsLinkSelectionMode] = useState(false);
  const [isChatSelectionMode, setIsChatSelectionMode] = useState(false);
  const [selectedChatIds, setSelectedChatIds] = useState<Set<string>>(new Set());
  const [selectedFile, setSelectedFile] = useState<{ id: string; name: string; type: string; size: string; sender?: string; icon?: string } | null>(null);
  const [isFileSelectionMode, setIsFileSelectionMode] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isForwardScreenVisible, setIsForwardScreenVisible] = useState(false);
  const [linksToForward, setLinksToForward] = useState<string[]>([]);
  const [filesToForward, setFilesToForward] = useState<string[]>([]);
  const itemRefs = useRef<Map<string, View | null>>(new Map());
  const [activeFilter, setActiveFilter] = useState<ChatFilterType>('Chats');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedLink, setSelectedLink] = useState<VoiceChat | null>(null);
  const [selectedChatsForLinks, setSelectedChatsForLinks] = useState<ChatItem[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<VoiceChat | null>(null);
  const [pressImage, setPressImage] = useState(false);
  const [modalPosition, setModalPosition] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedLinks, setSelectedLinks] = useState<VoiceChat[]>([]);
  const [selectedVoices, setSelectedVoices] = useState<VoiceChat[]>([]);
  const [linkMenuPosition, setLinkMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [isLinkActionSheetVisible, setIsLinkActionSheetVisible] = useState(false);
  const [showCopiedToast, setShowCopiedToast] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  // Mock data commented out – use real data only (except Links tab)
  const [voiceChats, setVoiceChats] = useState<VoiceChat[] | FileResult[]>(() =>
    // dummyChatsData.filter(chat => chat.voiceUrl)
    []
  );
  const [isDeletingChats, setIsDeletingChats] = useState(false);

  const [selectedFilesObj, setSelectedFilesObj] = useState<FileResult[]>([]);

  const [selectedLinkContact, setSelectedLinkContact] = useState<{
    name: string;
    avatar: string;
    timestamp: string
  } | null>(null);

  const [messageSearchResults, setMessageSearchResults] = useState<GlobalMessageSearchResult[]>([]);
  const [messageSearchLoading, setMessageSearchLoading] = useState(false);
  const [messageSearchError, setMessageSearchError] = useState<string | null>(null);
  const [linksByChatId, setLinksByChatId] = useState<Record<string, LinkItem[]>>({});

  const isPriorityMessage = true;
  const [priorityTab, setPriorityTab] = useState<'all' | 'priority' | 'chats'>(isPriorityMessage ? 'all' : 'chats');

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const sheetRef = useRef<BottomSheetModal>(null);
  const voiceListRef = useRef<any>(null);

  const { contacts: shareableContacts, loading: shareableLoading, ensureLoaded: ensureShareableLoaded } = useShareableContacts();
  useEffect(() => {
    if (isForwardScreenVisible) ensureShareableLoaded();
  }, [isForwardScreenVisible, ensureShareableLoaded]);

  const {
    currentTrackId,
    isPlaying,
    activeVoiceMessage,
    handlePlay,
    handleCloseVoiceMessage
  } = useVoicePlayer();


  // loadChats is now provided by useLoadChats hook

  // Setup WebSocket listeners for chat updates
  useEffect(() => {
    if (!isWebSocketConnected) {
      return;
    }

    console.log('🔌 Setting up WebSocket listeners for chats...');

    // Listen for new messages (Redux add/update is handled globally in useChatSync; here only Chats-specific behavior)
    const unsubscribeMessage = subscribeToWebSocket('message', (event) => {
      if (event.type === 'message') {
        const message = event.message;
        const chatId = message.chat_group_id;
        const isFromCurrentUser = currentUserId && message.sender_id === currentUserId;
        if (!isFromCurrentUser) {
          markMessageAsDelivered(chatId, message.id).catch(err => {
            console.warn('Failed to mark message as delivered:', err);
          });
        }
      }
    });

    const unsubscribeMessageDelivered = subscribeToWebSocket('message_delivered', (event) => {
      if (event.type === 'message_delivered') {
        const ev = event as { type: 'message_delivered'; message_id: string; group_id: string };
        const chatIdFromEvent = ev.group_id;
        const messages = getChatMessages(chatIdFromEvent);
        const found = messages.find((m: Message) => m.id === ev.message_id);
        if (found && found.status !== 'READ' && !found.isRead) {
          updateMessage(chatIdFromEvent, ev.message_id, { status: 'DELIVERED', isRead: false });
          const chat = chats[chatIdFromEvent];
          if (chat?.lastMessageId === ev.message_id) {
            updateChat(chatIdFromEvent, { lastMessageStatus: 'DELIVERED' });
          }
        }
      }
    });

    // message_sent: Redux add/update is handled globally in useChatSync
    const unsubscribeMessageSent = subscribeToWebSocket('message_sent', () => { });

    // Listen for message_read events (updates status to READ)
    const unsubscribeMessageRead = subscribeToWebSocket('message_read', (event) => {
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

      Object.keys(chats).forEach(chatId => {
        const chat = chats[chatId];
        if (chat.lastMessageId !== message_id || chat.lastMessageSenderId !== currentUserId) return;
        if (group_id && group_id !== chatId) return;

        const isGroup = !!chat.isGroup;
        const memberCount = chat?.members?.length ?? 0;
        const expectedReadCount = isGroup && memberCount > 0 ? memberCount - 1 : 1;

        if (isGroup && expectedReadCount > 0) {
          const messages = getChatMessages(chatId);
          const message = messages.find(m => m.id === message_id);
          if (!message) return;
          const existingReceipts = message.readReceipts || [];
          const hasReceipt = existingReceipts.some((r) => String(r.user_id) === String(user_id));
          const newReceipts = hasReceipt ? existingReceipts : [...existingReceipts, {
            user_id,
            username: messageReadEvent.username ?? '',
            name: messageReadEvent.name ?? undefined,
            userImage: messageReadEvent.userImage,
            read_at: messageReadEvent.read_at,
          }];
          const allRead = newReceipts.length >= expectedReadCount;
          updateMessage(chatId, message_id, {
            readReceipts: newReceipts,
            status: allRead ? 'READ' : message.status,
            isRead: allRead,
          });
          if (allRead) {
            updateChat(chatId, { lastMessageStatus: 'READ' });
          }
        } else {
          updateChat(chatId, { lastMessageStatus: 'READ' });
        }
      });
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

        if (typingEvent.user_id !== currentUserId && chats[typingEvent.group_id]) {
          if (typingEvent.is_typing) {
            setTypingStatus({
              chatId: typingEvent.group_id,
              userId: typingEvent.user_id,
              userName: (typingEvent as any).name || typingEvent.username,
              userAvatar: typingEvent.avatar,
              isTyping: true
            });
          } else {
            clearTypingStatus(typingEvent.group_id);
          }
        }
      }
    });


    // Note: We don't need to listen for message_read events here because:
    // The message_read events are handled in MessagesScreen when a chat is opened
    // The unread_count is updated there after receiving the WebSocket broadcast

    // Listen for chat updates
    const unsubscribeConnected = subscribeToWebSocket('connected', (event) => {
      if (event.type === 'connected') {
        console.log('✅ WebSocket connected, auto-subscribed to groups:', event.subscribed_groups);
        // Don't reload chats - they persist through state
        if (chatsList.length === 0) {
          loadChats();
        }
      }
    });

    const unsubscribePresence = subscribeToWebSocket('presence_response', (event) => {
      if (event.type === 'presence_response') {
        const presenceArray = (event as any).presence || [];
        console.log('📥 Presence response received for', presenceArray.length, 'users');

        presenceArray.forEach((presence: any) => {
          Object.keys(chats).forEach(chatId => {
            const chat = chats[chatId];
            if (!chat.isGroup && chat.otherUserId === presence.user_id) {
              updateChat(chatId, {
                otherUserPresenceStatus: presence.status,
                otherUserLastSeen: presence.last_seen
              });
            }
          });
        });
      }
    });

    const unsubscribeNewChat = subscribeToWebSocket('new_chat', (event) => {
      if (event.type === 'new_chat') {
        const newChatEvent = event as any;
        const group = newChatEvent.group;

        if (!group || !group.id) {
          console.warn('⚠️ Invalid new_chat event: missing group or group.id');
          return;
        }

        const existingChat = chats[group.id];
        const isUpdate = !!existingChat;

        console.log('🆕 New chat received via WebSocket:', group.id, group.name);

        // Extract member IDs for Redux
        const memberIds = Array.isArray(group.members)
          ? group.members.map((member: any) => member.user_id)
          : [];

        // Determine if this is a direct chat or group
        const isGroup = group.type !== 'DIRECT';

        let otherUserId: string | undefined = undefined;
        let otherUserUsername: string | undefined = undefined;
        let otherUserAvatar: string | undefined = undefined;

        if (!isGroup && Array.isArray(group.members)) {
          const otherMember = group.members.find(
            (member: any) => member.user_id !== currentUserId
          );
          if (otherMember) {
            otherUserId = otherMember.user_id;
            otherUserUsername = otherMember.username;
            otherUserAvatar = otherMember.userImage || otherMember.avatar;
          }
        }

        const updatedAt = group.updated_at ? parseUTCTimestamp(group.updated_at) : Date.now();
        const createdAt = group.created_at ? parseUTCTimestamp(group.created_at) : updatedAt;

        const chatName = !isGroup && otherUserUsername
          ? otherUserUsername
          : (group.name || 'Unnamed Chat');
        const chatAvatar = !isGroup && otherUserAvatar
          ? otherUserAvatar
          : (group.avatar || undefined);

        if (isUpdate) {
          // Update existing chat with new member list and group data
          updateChat(group.id, {
            name: chatName,
            avatar: chatAvatar,
            members: memberIds.length > 0 ? memberIds : undefined,
            ownerId: group.owner_id,
            adminIds: group.admin_ids || [],
            updatedAt: updatedAt,
            otherUserId: otherUserId,
            otherUserUsername: otherUserUsername,
            otherUserAvatar: otherUserAvatar,
          });
          console.log('✅ Chat updated in Redux:', group.id, `Members: ${memberIds.length}`);
        } else {
          // Add new chat
          const newChat: Chat = {
            id: group.id,
            name: chatName,
            avatar: chatAvatar,
            lastMessage: undefined,
            lastMessageId: undefined,
            lastMessageTime: updatedAt,
            lastMessageStatus: undefined,
            lastMessageSenderId: undefined,
            lastSender: undefined,
            unreadCount: 0,
            isPinned: false,
            isMuted: false,
            isGroup: isGroup,
            members: memberIds.length > 0 ? memberIds : undefined,
            createdBy: group.created_by,
            ownerId: group.owner_id,
            adminIds: group.admin_ids || [],
            createdAt: createdAt,
            updatedAt: updatedAt,
            otherUserId: otherUserId,
            otherUserUsername: otherUserUsername,
            otherUserAvatar: otherUserAvatar
          };

          addChat(newChat);
          console.log('✅ New chat added to Redux:', group.id, chatName, 'otherUser:', otherUserUsername);
        }
      }
    });

    const unsubscribeMessageDeleted = subscribeToWebSocket('message_deleted', (event) => {
      if (event.type === 'message_deleted') {
        const deletedEvent = event as {
          type: 'message_deleted';
          message_id: string;
          group_id: string;
          delete_type?: string;
        };

        const chatId = deletedEvent.group_id;
        const chat = chats[chatId];

        if (!chat) {
          return;
        }

        const isLastMessage = chat.lastMessageId === deletedEvent.message_id;

        if (isLastMessage) {
          const messages = getChatMessages(chatId);
          const messageBeingDeleted = messages.find(msg => msg.id === deletedEvent.message_id);

          if (messageBeingDeleted) {
            const isDeletedByCurrentUser = messageBeingDeleted.senderId === currentUserId;

            if (deletedEvent.delete_type === 'delete_for_me') {
              const remainingMessages = messages.filter(msg =>
                msg.id !== deletedEvent.message_id && !msg.isDeleted
              );

              if (remainingMessages.length > 0) {
                const newLastMessage = remainingMessages[remainingMessages.length - 1];
                const prevMsgType = (newLastMessage as any).messageType ?? (newLastMessage.type ? String(newLastMessage.type).toUpperCase() : undefined);
                updateChat(chatId, {
                  lastMessage: newLastMessage.content,
                  lastMessageId: newLastMessage.id,
                  lastMessageTime: newLastMessage.timestamp,
                  lastMessageSenderId: newLastMessage.senderId,
                  lastSender: newLastMessage.senderId === currentUserId ? 'You' : newLastMessage.senderName,
                  lastMessageStatus: newLastMessage.senderId === currentUserId ? newLastMessage.status : undefined,
                  messageType: prevMsgType,
                });
              } else {
                updateChat(chatId, {
                  lastMessage: '',
                  lastMessageId: undefined,
                  lastMessageTime: undefined,
                  lastMessageSenderId: undefined,
                  lastSender: undefined,
                  lastMessageStatus: undefined,
                  messageType: undefined,
                });
              }
            } else {
              const deletedMessageText = isDeletedByCurrentUser
                ? "You deleted this message."
                : "This message was deleted.";

              updateChat(chatId, {
                lastMessage: deletedMessageText,
                lastMessageId: deletedEvent.message_id,
                lastMessageTime: messageBeingDeleted.timestamp,
                lastMessageSenderId: messageBeingDeleted.senderId,
                lastSender: isDeletedByCurrentUser ? 'You' : messageBeingDeleted.senderName,
                lastMessageStatus: isDeletedByCurrentUser ? messageBeingDeleted.status : undefined,
                messageType: 'TEXT',
              });
            }
          } else {
            const deletedMessageText = chat.lastMessageSenderId === currentUserId
              ? "You deleted this message."
              : "This message was deleted.";

            updateChat(chatId, {
              lastMessage: deletedMessageText,
              messageType: 'TEXT',
            });
          }
        }
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeMessageSent();
      unsubscribeMessageDelivered();
      unsubscribeMessageRead();
      unsubscribeConnected();
      unsubscribePresence();
      unsubscribeTyping();
      unsubscribeNewChat();
      unsubscribeMessageDeleted();
    };
  }, [isWebSocketConnected, subscribeToWebSocket, updateChat, updateMessage, addChat, chats, loadChats, currentUserId, chatsList.length, setTypingStatus, clearTypingStatus, getChatMessages]);

  // Ensure loading state is correct when chats are already loaded
  useEffect(() => {
    if (chatsList.length > 0 && isLoadingChats) {
      setLoadingChats(false);
      hasAttemptedLoadRef.current = true;
    }
  }, [chatsList.length, isLoadingChats, setLoadingChats]);

  // Load chats when synced (only once)
  // Load chats on mount (hook handles duplicate prevention and state checks)
  useEffect(() => {
    loadChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function triggerHapticFeedback() {
    if (Platform.OS === 'ios') {
      // iOS haptic feedback
      Vibration.vibrate(10);
    } else {
      // Android haptic feedback
      Vibration.vibrate(50);
    }
  }

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      chatWebSocket.reconnect();
      await loadChats(true);
    } finally {
      setRefreshing(false);
    }
  }, [loadChats]);

  const displayChats = useMemo(() => {
    // Mock data commented out for Chats/Media – use real data only (except Links tab)
    // if (isPriorityMessage) {
    //   const chatItems = dummyChatsData.map(chat => {
    //     const lastMessageTime = chat.lastMessageTime || Date.now();
    //     ...
    //     return { ...chat, timestamp, lastMessageTime, unreadCount, isPinned, isMuted, isGroup } as ChatItem;
    //   });
    //   if (priorityTab === 'priority') return chatItems.filter(chat => chat.isPriority === true);
    //   return chatItems;
    // }
    // if (isPriorityMessage) {
    //   return [];
    // }

    // Real chat data (chats tab)
    if (!chatsList || !Array.isArray(chatsList) || !chats) {
      return [];
    }

    const chatItems = chatsList.map(chatId => {
      if (!chatId) return null;
      const chat = chats[chatId];
      if (!chat) return null;

      const lastMessageTime = chat.lastMessageTime || chat.updatedAt || Date.now();
      const date = new Date(lastMessageTime);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      let timestamp: string;
      if (diffInHours < 24) {
        timestamp = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      } else if (diffInHours < 48) {
        timestamp = 'Yesterday';
      } else if (diffInHours < 168) {
        timestamp = date.toLocaleDateString('en-US', { weekday: 'short' });
      } else {
        timestamp = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }

      // Determine status to show (only if last message is from current user)
      let status: 'sent' | 'delivered' | 'read' | undefined = undefined;
      if (chat.lastMessageStatus && chat.lastMessageSenderId === currentUserId) {
        status = chat.lastMessageStatus.toLowerCase() as 'sent' | 'delivered' | 'read';
      }

      const typing = typingStatus[chatId];
      const isTyping = typing?.isTyping === true;
      const typingUserName = typing?.userName;

      let displayMessage = chat.lastMessage || '';
      if (isTyping) {
        if (chat.isGroup && typingUserName) {
          displayMessage = `${typingUserName}: typing...`;
        } else {
          displayMessage = 'typing...';
        }
      } else if (chat.messageType && chat.messageType !== 'TEXT') {
        const senderName =
          chat.lastMessageSenderId === currentUserId
            ? 'You'
            : chat.isGroup
              ? (chat.lastSender || 'Unknown')
              : (chat.name || chat.otherUserUsername || 'Unknown');
        const mediaLabel =
          chat.messageType === 'IMAGE'
            ? 'a photo'
            : chat.messageType === 'VIDEO'
              ? 'a video'
              : chat.messageType === 'AUDIO'
                ? 'a voice message'
                : chat.messageType === 'FILE'
                  ? 'a file'
                  : chat.messageType === 'STICKER'
                    ? 'a sticker'
                    : chat.messageType === 'TRANSACTION'
                      ? 'a transaction'
                      : 'a file';
        displayMessage = `${senderName} sent ${mediaLabel}`;
      }

      // Determine lastSender: show "YOU" if last message is from current user, otherwise use stored lastSender
      let lastSender: string | undefined = undefined;
      if (chat.isGroup) {
        if (chat.lastMessageSenderId === currentUserId) {
          lastSender = 'You';
        } else {
          lastSender = chat.lastSender;
        }
      }

      const displayAvatar = !chat.isGroup && chat.otherUserAvatar
        ? chat.otherUserAvatar
        : (chat.avatar || '');

      return {
        id: chat.id,
        userId: chat.members?.[0] || chat.id,
        name: chat.name || 'Unknown',
        avatar: displayAvatar,
        lastMessage: displayMessage,
        timestamp,
        lastMessageTime,
        unreadCount: chat.unreadCount || 0,
        isPinned: chat.isPinned || false,
        isMuted: chat.isMuted || false,
        isGroup: chat.isGroup || false,
        lastSender: lastSender,
        status: status,
        messageType: chat.messageType,
        createdBy: chat.createdBy,
        otherUserId: chat.otherUserId,
        otherUserUsername: chat.otherUserUsername,
        otherUserAvatar: chat.otherUserAvatar,
        isTyping: isTyping,
        typingUserName: typingUserName,
        isPriority: chat.isPriority ?? false,
      } as ChatItem;
    }).filter(Boolean) as ChatItem[];

    if (isPriorityMessage && priorityTab === 'priority') {
      return chatItems.filter((c) => c.isPriority);
    }

    chatItems.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      const timeA = a.lastMessageTime || 0;
      const timeB = b.lastMessageTime || 0;
      return timeB - timeA;
    });

    return chatItems;
  }, [chats, chatsList, currentUserId, typingStatus, isPriorityMessage, priorityTab]);

  const filteredChats = useMemo(() => {
    if (isPriorityMessage) {
      if ((isSearchFocused || !!searchText.trim()) && activeSearchTab === 'chats') {
        const searchLower = searchText.toLowerCase();
        return displayChats.filter(
          chat =>
            (chat.name || '').toLowerCase().includes(searchLower) ||
            (chat.lastMessage || '').toLowerCase().includes(searchLower)
        );
      }
      return displayChats;
    }

    if (activeSearchTab !== 'chats') {
      return [];
    }
    if (!searchText || !searchText.trim()) {
      return displayChats;
    }
    const searchLower = searchText.toLowerCase();
    return displayChats.filter(
      chat =>
        (chat.name || '').toLowerCase().includes(searchLower) ||
        (chat.lastMessage || '').toLowerCase().includes(searchLower)
    );
  }, [searchText, activeSearchTab, displayChats, isPriorityMessage, isSearchFocused]);

  const filteredLinks = useMemo(() => {
    if (activeFilter !== 'Links') {
      return [];
    }
    const chatsWithLinks = displayChats.filter(
      (chat) => linksByChatId[chat.id]?.length > 0
    );
    let result = chatsWithLinks.map((chat) => ({
      ...chat,
      links: linksByChatId[chat.id] ?? [],
    }));
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      result = result.filter(
        (chat) =>
          chat.name.toLowerCase().includes(searchLower) ||
          (chat.links ?? []).some(
            (l) =>
              l.title?.toLowerCase().includes(searchLower) ||
              (l.url ?? '').toLowerCase().includes(searchLower)
          )
      );
    }
    return result;
  }, [activeFilter, displayChats, linksByChatId, searchText]);

  useEffect(() => {
    if (activeFilter !== 'Links' || !chatsList?.length || !chats) return;
    const limit = 25;
    const chatIds = chatsList.slice(0, limit);
    let cancelled = false;
    (async () => {
      const next: Record<string, LinkItem[]> = {};
      for (const chatId of chatIds) {
        if (cancelled) break;
        const chat = chats[chatId];
        if (!chat) continue;
        try {
          const response = chat.isGroup
            ? await getProfileContentGroupWithCache<{ title?: string; url?: string }>(chatId, 'links', { limit: 50 })
            : await getProfileContentWithCache<{ title?: string; url?: string }>(chatId, 'links', { limit: 50 });
          const rawItems =
            (response?.data as any)?.items ??
            (response as any)?.items ??
            (Array.isArray((response as any)?.data) ? (response as any).data : []);
          const items = Array.isArray(rawItems) ? rawItems : [];
          const linkItems: LinkItem[] = items.map((it) => ({
            title: it.title ?? '',
            url: it.url ?? undefined,
          })).filter((l) => l.url);
          if (linkItems.length > 0) next[chatId] = linkItems;
        } catch {
          // skip failed chat
        }
      }
      if (!cancelled) setLinksByChatId((prev) => ({ ...prev, ...next }));
    })();
    return () => { cancelled = true; };
  }, [activeFilter, chatsList, chats]);

  const filteredVoiceChats = useMemo(() => {
    if (!searchText.trim()) {
      return voiceChats;
    }
    const searchLower = searchText.toLowerCase();
    return voiceChats.filter(chat =>
      chat.name.toLowerCase().includes(searchLower) ||
      chat.duration?.toLowerCase().includes(searchLower) ||
      chat.timestamp?.toLowerCase().includes(searchLower));
  }, [searchText, voiceChats]);

  const messageSearchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSearchFocused) {
      setMessageSearchResults([]);
      setMessageSearchError(null);
      if (messageSearchDebounceRef.current) {
        clearTimeout(messageSearchDebounceRef.current);
        messageSearchDebounceRef.current = null;
      }
      return;
    }

    const query = searchText.trim();
    const doSearch = (searchQuery: string) => {
      setMessageSearchLoading(true);
      setMessageSearchError(null);
      searchMessages(searchQuery, 50)
        .then((response) => {
          setMessageSearchResults(response.results ?? []);
        })
        .catch((err) => {
          setMessageSearchResults([]);
          setMessageSearchError(err?.response?.data?.message ?? err?.message ?? 'Search failed');
        })
        .finally(() => {
          setMessageSearchLoading(false);
        });
    };

    if (!query) {
      doSearch('');
      return;
    }

    messageSearchDebounceRef.current = setTimeout(() => {
      doSearch(query);
    }, 350);

    return () => {
      if (messageSearchDebounceRef.current) {
        clearTimeout(messageSearchDebounceRef.current);
      }
    };
  }, [searchText, isSearchFocused]);

  const MEDIA_MESSAGE_TYPES = ['IMAGE', 'VIDEO'];
  const VOICE_MESSAGE_TYPES = ['AUDIO', 'VOICE'];
  const hasHttps = (content: string | undefined) =>
    typeof content === 'string' && (content.includes('https') || content.includes('http'));

  const filteredMessageSearchResultsByTab = useMemo(() => {
    const type = (result: GlobalMessageSearchResult) =>
      (result.message.message_type || 'TEXT').toUpperCase();
    const content = (result: GlobalMessageSearchResult) => result.message.content || '';
    switch (activeFilter) {
      case 'Chats':
        return messageSearchResults.filter((r) => type(r) === 'TEXT');
      case 'Media':
        return messageSearchResults.filter((r) => MEDIA_MESSAGE_TYPES.includes(type(r)));
      case 'Files':
        return messageSearchResults.filter((r) => type(r) === 'FILE');
      case 'Voice':
        return messageSearchResults.filter((r) => VOICE_MESSAGE_TYPES.includes(type(r)));
      case 'Links':
        return messageSearchResults.filter((r) => hasHttps(content(r)));
      default:
        return messageSearchResults;
    }
  }, [messageSearchResults, activeFilter]);

  const handleLinkDelete = () => {
    if (selectedLinks.size === 0) return;
    console.log('Deleting links:', Array.from(selectedLinks));
    // Handle delete action
    setSelectedLinks(new Set());
    setIsLinkSelectionMode(false);
  };

  const handleLinkShare = () => {
    if (selectedLinks.size === 0) return;
    console.log('Sharing links:', Array.from(selectedLinks));
    // Handle share action
  };

  const handleFileDelete = () => {
    if (selectedFiles.size === 0) return;
    console.log('Deleting files:', Array.from(selectedFiles));
    // Handle delete action
    setSelectedFiles(new Set());
    setIsFileSelectionMode(false);
  };

  function handleFilePress(file: { id: string; name: string; type: string; size: string; sender?: string; icon?: string }) {
    // Navigate to chat or open file
    console.log('File pressed:', file);
    // You can navigate to Messages screen with file data if needed
  }

  function handleFileLongPress(file: { id: string; name: string; type: string; size: string; sender?: string; icon?: string }, position: { x: number; y: number; width: number }) {
    setSelectedFile(file);
    setLinkMenuPosition(position);
    setIsLinkActionSheetVisible(true);

    // Toggle file selection similar to voice selection
    setSelectedFilesObj(prev => {
      const exists = prev.find(f => f.id === file.id);
      if (exists) {
        return prev;
      } else {
        return [...prev, file];
      }
    });
  };

  function handleSearchChange(text: string) {
    setSearchText(text);
  };

  function handleSearchFocus() {
    setIsSearchFocused(true);
    if (isPriorityMessage) {
      setPriorityTab(prev => (prev === 'priority' ? 'priority' : 'all'));
    }
  }

  function handleSearchCancel() {
    setSearchText('');
    setIsSearchFocused(false);
    setActiveFilter('Chats');
    setMessageSearchResults([]);
    setMessageSearchLoading(false);
    setMessageSearchError(null);
    if (activeFilter === 'Files') {
      setIsFileSelectionMode(false);
      setSelectedFilesObj([]);
    }

    if (isSelectionMode) {
      setIsSelectionMode(false);
      setSelectedLinks([]);
      setSelectedChatsForLinks([]);
      setSelectedVoices([]);
      setSelectedFilesObj([]);
      setSelectedFilesObj([]);
    }
    if (!isPriorityMessage) {
      setPriorityTab('chats');
    } else {
      setPriorityTab(prev => (prev === 'priority' ? 'priority' : 'all'));
    }
  };

  function handleFilterChange(filter: ChatFilterType) {
    setActiveFilter(filter);
    setIsSelectionMode(false);
    setSelectedLinks([]);
    setSelectedVoices([]);
    setSelectedFilesObj([]);
    setIsFileSelectionMode(false);
  };

  function handleLinkLongPress(item: VoiceChat, position: { x: number; y: number }) {
    setSelectedLink(item);
    setSelectedLinks([item]);
    setLinkMenuPosition(position);
    setIsLinkActionSheetVisible(true);
  };

  const toggleVoiceSelection = useCallback((voiceChat: VoiceChat) => {
    setSelectedVoices(prev => {
      const exists = prev.find(v => v.id === voiceChat.id);
      return exists
        ? prev.filter(v => v.id !== voiceChat.id)
        : [...prev, voiceChat];
    });
  }, []);

  function handleCopyLink() {
    console.log('handleCopyLink called:', { selectedLink, selectedLinkUrl: selectedLink?.url, activeFilter });
    const linkUrl = selectedLink?.links?.[0]?.url;
    if (!selectedLink || !linkUrl) {
      console.warn('handleCopyLink: No link to copy');
      return;
    }

    const url = linkUrl.trim().startsWith('http')
      ? linkUrl.trim()
      : `https://${linkUrl.trim()}`;

    Clipboard.setString(url);
    setIsLinkActionSheetVisible(false);
    setShowCopiedToast(true);
    setTimeout(() => {
      setShowCopiedToast(false);
    }, 1500);
    console.log('Copied link:', url);
  };

  function handleShowInChat() {
    if (activeFilter === 'Links' && selectedLink && selectedLink.id) {
      setIsLinkActionSheetVisible(false);
      navigationRef.navigate('Messages', {
        userId: selectedLink.id,
      });
    } else if (activeFilter === 'Voice' && selectedVoice) {
      setIsLinkActionSheetVisible(false);
      navigationRef.navigate('Messages', {
        userId: selectedVoice.id,
      });
    } else if (activeFilter === 'Files' && selectedFile) {
      setIsLinkActionSheetVisible(false);
      navigationRef.navigate('Messages', {
        userId: selectedFile.id,
      });
    }
  };

  const handleForwardSheet = () => {
    bottomSheetRef.current?.present();
    setIsLinkActionSheetVisible(false);
  };

  function handleSelect() {
    if (activeFilter === 'Links' && selectedLink && selectedLink.id) {
      setIsLinkActionSheetVisible(false);
      setIsSelectionMode(true);
      setSelectedLinks([selectedLink]);
    } else if (activeFilter === 'Voice' && selectedVoice) {
      setIsLinkActionSheetVisible(false);
      setIsSelectionMode(true);
      setSelectedVoices([selectedVoice]);
    } else if (activeFilter === 'Files' && selectedFile) {
      setIsLinkActionSheetVisible(false);
      setIsFileSelectionMode(true);
      // Add the selected file to the selectedFilesObj array if not already there
      setSelectedFilesObj(prev => {
        const exists = prev.find(f => f.id === selectedFile.id);
        if (!exists) {
          return [...prev, selectedFile];
        }
        return prev;
      });
    }
  }

  function handleDeleteSelected() {
    setShowDeleteModal(true);
  };

  function handleDeleteSelectedVoices() {
    if (selectedVoices.length === 0) return;

    setVoiceChats(prev =>
      prev.filter(voice => !selectedVoices.some(v => v.id === voice.id))
    );

    setSelectedVoices([]);
    setIsSelectionMode(false);
    setShowDeleteModal(false);
  }

  function handleDeleteFiles() {
    if (selectedFilesObj.length === 0) return;

    setVoiceChats(prev =>
      prev.filter(voice => !selectedFilesObj.some(v => v.id === voice.id))
    );

    setSelectedFilesObj([]);
    setIsFileSelectionMode(false);
    setShowDeleteModal(false);
  }

  function handleDeleteSelectedLinks() {
    if (selectedLinks.length === 0) return;

    setVoiceChats(prev =>
      prev.filter(link => !selectedLinks.some(v => v.id === link.id))
    );

    setSelectedLinks([]);
    setIsSelectionMode(false);
    setShowDeleteModal(false);
  };

  const handleOpenSheet = () => {
    sheetRef.current?.present();
  };

  async function handlePinUnpinSelected() {
    if (selectedChatIds.size === 0) return;

    const selectedChatItems = filteredChats.filter(chat => selectedChatIds.has(chat.id));
    if (selectedChatItems.length === 0) return;

    try {
      if (allSelectedChatsArePinned) {
        const chatIds = Array.from(selectedChatIds);
        console.log('📌 Unpinning all selected chats:', chatIds);
        const response = await bulkUnpinChats(chatIds);

        if (response && response.success) {
          chatIds.forEach(chatId => {
            updateChat(chatId, { isPinned: false });
          });
          console.log('✅ Successfully unpinned chats:', chatIds);
          setIsChatSelectionMode(false);
          setSelectedChatIds(new Set());
        } else {
          console.error('❌ Failed to unpin chats - API returned unsuccessful response:', response);
          Alert.alert('Error', 'Failed to unpin chats. Please try again.');
        }
      } else {
        const unpinnedChatIds = selectedChatItems
          .filter(chat => !chat.isPinned)
          .map(chat => chat.id);

        if (unpinnedChatIds.length > 0) {
          console.log('📌 Pinning unpinned chats:', unpinnedChatIds);
          const response = await bulkPinChats(unpinnedChatIds);

          if (response && response.success) {
            unpinnedChatIds.forEach(chatId => {
              updateChat(chatId, { isPinned: true });
            });
            console.log('✅ Successfully pinned chats:', unpinnedChatIds);
            setIsChatSelectionMode(false);
            setSelectedChatIds(new Set());
          } else {
            console.error('❌ Failed to pin chats - API returned unsuccessful response:', response);
            Alert.alert('Error', 'Failed to pin chats. Please try again.');
          }
        }
      }
    } catch (error: any) {
      const statusCode = error?.response?.status;
      const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';

      console.error('❌ Error pinning/unpinning chats:', {
        statusCode,
        errorMessage,
        error
      });

      Alert.alert('Error', errorMessage || 'Failed to pin/unpin chats. Please try again.');
    }
  }

  // Check if ALL selected chats are pinned
  const allSelectedChatsArePinned = useMemo(() => {
    if (selectedChatIds.size === 0) return false;
    const selectedChats = filteredChats.filter(chat => selectedChatIds.has(chat.id));
    if (selectedChats.length === 0) return false;
    return selectedChats.every(chat => chat.isPinned === true);
  }, [selectedChatIds, filteredChats]);

  const handlePressAvatar = (avatarUri: string | undefined, coords: { x: number; y: number; width: number; height: number }) => {
    if (!avatarUri) return;
    setSelectedImage(avatarUri);
    setModalPosition(coords);
    setPressImage(true);
  };

  function handleVoiceLongPress(item: VoiceChat, position: { x: number; y: number }) {
    setSelectedVoice(item);
    setLinkMenuPosition(position);
    setIsLinkActionSheetVisible(true);

    setSelectedVoices(prev => {
      const exists = prev.find(v => v.id === item.id);
      if (exists) {
        return prev;
      } else {
        return [...prev, item];
      }
    });
  };

  const handleForwardSend = (selectedContactIds: string[]) => {
    console.log('Forwarding to contacts:', {
      links: linksToForward,
      files: filesToForward,
      contacts: selectedContactIds
    });
    setIsForwardScreenVisible(false);
    setLinksToForward([]);
    setFilesToForward([]);
    setSelectedLinks(new Set());
    setSelectedFiles(new Set());
  };

  const rnBiometrics = new ReactNativeBiometrics();

  const authenticatePriorityChat = useCallback(async () => {
    try {
      const { available, biometryType } =
        await rnBiometrics.isSensorAvailable();

      if (!available) {
        Alert.alert(
          'Biometric Authentication Unavailable',
          'Please enable Face ID or biometrics to open priority chats.'
        );
        return false;
      }

      const promptMessage =
        biometryType === ReactNativeBiometrics.FaceID
          ? 'Confirm your identity with Face ID to open this priority chat'
          : 'Confirm your identity to open this priority chat';

      const { success } = await rnBiometrics.simplePrompt({
        promptMessage,
        cancelButtonText: 'Cancel',
      });

      return success;
    } catch (error) {
      console.log('Biometric authentication failed:', error);
      return false;
    }
  }, []);

  async function handleChatPress(chatId: string, item: ChatItem) {
    const shouldAuthenticate = priorityTab === 'priority' && item.isPriority;
    let isPriorityAuthenticated = false;

    if (shouldAuthenticate) {
      const isAuthenticated = await authenticatePriorityChat();
      if (!isAuthenticated) {
        return;
      }
      isPriorityAuthenticated = true;
    }

    const chat = chats[chatId];

    if (chat && chat.unreadCount > 0) {
      updateChat(chatId, { unreadCount: 0 });
      console.log('✅ Updated unread count to 0 when opening chat:', chatId);
    }

    if (chat?.isGroup) {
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

      let memberCount = chat.members && Array.isArray(chat.members) ? chat.members.length : 0;


      if (memberCount === 0 && chat.name) {
        const match = chat.name.match(/(\d+)\s*member/i);
        if (match) {
          memberCount = parseInt(match[1], 10);
        }
      }

      navigationRef.navigate('Messages', {
        groupId: chatId,
        groupName: chat.name,
        groupAvatar: chat.avatar,
        memberCount: memberCount,
        timestamp: Date.now(),
      });
    } else {
      const userId = chat?.otherUserId || item.userId || chatId;
      const isPaidChat = item.isPriority ?? chat?.isPriority ?? false;

      if (isPaidChat) {
        navigationRef.navigate('PaidMessages', {
          userId,
          chatId,
          userData: {
            id: userId,
            name: item.name || chat?.name || 'User',
            avatar: item.avatar || chat?.otherUserAvatar,
            username: item.name || chat?.otherUserUsername,
          },
          messagePrice: 20,
          replyPrice: 2,
          messagesLeft: 44,
          repliesLeft: 2,
          presenceStatus: chat?.otherUserPresenceStatus,
          lastSeen: chat?.otherUserLastSeen,
        });
      } else {
        navigationRef.navigate('Messages', {
          userId: userId,
          chatId: chatId,
          presenceStatus: chat?.otherUserPresenceStatus,
          lastSeen: chat?.otherUserLastSeen,
          timestamp: Date.now(),
          isPriorityAuthenticated: isPriorityAuthenticated
        });
      }
    }
  }

  function handleMessageSearchResultPress(result: GlobalMessageSearchResult) {
    const { chat } = result;
    if (chat.group_type === 'DIRECT' && chat.other_user_id) {
      navigationRef.navigate('Messages', {
        userId: chat.other_user_id,
        chatId: chat.chat_id,
        timestamp: Date.now(),
      });
    } else {
      navigationRef.navigate('Messages', {
        groupId: chat.chat_id,
        groupName: chat.display_name,
        groupAvatar: chat.display_avatar,
        timestamp: Date.now(),
      });
    }
  }

  function handleChatLongPress(chat: ChatItem) {
    triggerHapticFeedback();
    setSelectedChat(chat);
    setIsContextMenuVisible(true);
  }

  function handleChatSelect(chatId: string) {
    setSelectedChatIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chatId)) {
        newSet.delete(chatId);
      } else {
        newSet.add(chatId);
      }
      return newSet;
    });
  }


  function handleCancelSelection() {
    setIsChatSelectionMode(false);
    setSelectedChatIds(new Set());
  }

  async function handleBulkDeleteSelected() {
    if (selectedChatIds.size === 0) return;

    // Filter out group chats - only delete direct chats
    const selectedChatItems = filteredChats.filter(chat => selectedChatIds.has(chat.id));
    const directChatIds = selectedChatItems
      .map(chat => chat.id);



    const chatCount = selectedChatItems.length;
    const chatText = chatCount === 1 ? 'chat' : 'chats';

    Alert.alert(
      'Delete Chats',
      `Are you sure you want to delete ${chatCount} ${chatText}? This action cannot be undone.`,
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            setIsDeletingChats(true);
            try {
              console.log('🗑️ Attempting to bulk delete chats:', selectedChatItems);

              const response = await bulkDeleteGroups(directChatIds);

              if (response && response.success) {
                console.log('✅ Bulk delete successful:', {
                  deleted: response.deleted,
                  failed: response.failed
                });

                // Remove successfully deleted chats from Redux state
                response.deleted.forEach(chatId => {
                  removeChat(chatId);
                });

                // Log any failures
                if (response.failed && response.failed.length > 0) {
                  console.error('❌ Some chats failed to delete:', response.failed);
                }

                // Clear selection and exit selection mode
                setSelectedChatIds(new Set());
                setIsChatSelectionMode(false);
              } else {
                console.error('❌ Failed to bulk delete chats - API returned unsuccessful response:', response);
                Alert.alert('Error', 'Failed to delete chats. Please try again.');
              }
            } catch (error: any) {
              const statusCode = error?.response?.status;
              const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';

              console.error('❌ Error bulk deleting chats:', {
                statusCode,
                errorMessage,
                error
              });

              Alert.alert('Error', errorMessage || 'Failed to delete chats. Please try again.');
            } finally {
              setIsDeletingChats(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  }



  const hasGroupChatSelected = useMemo(() => {
    if (selectedChatIds.size === 0) return false;
    return filteredChats.some(chat =>
      selectedChatIds.has(chat.id) && chat.isGroup
    );
  }, [selectedChatIds, filteredChats]);


  async function handleContextMenuAction(action: 'mark-read' | 'mark-unread' | 'pin' | 'unpin' | 'mute' | 'unmute' | 'delete' | string) {
    if (!selectedChat) return;

    switch (action) {
      case 'select':
        setIsChatSelectionMode(true);
        setSelectedChatIds(new Set([selectedChat.id]));
        break;
      case 'mark-read':
        try {
          const response = await markAllMessagesAsRead(selectedChat.id);
          if (response && response.success) {
            updateChat(selectedChat.id, { unreadCount: 0 });

            console.log('✅ All messages marked as read:', selectedChat.id, 'count:', response.count);
          } else {
            console.error('❌ Failed to mark messages as read - API returned unsuccessful response:', response);
          }
        } catch (error: any) {
          const statusCode = error?.response?.status;
          const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';
          console.error('❌ Error marking messages as read:', {
            statusCode,
            errorMessage,
            groupId: selectedChat.id,
            error
          });
        }
        break;
      case 'mark-unread':
        try {
          const response = await markChatAsUnread(selectedChat.id);
          if (response && response.success) {
            // Set unreadCount to 1 to show as unread (red dot will appear)
            // The API sets force_unread_until timestamp, but for UI we just need unreadCount > 0
            updateChat(selectedChat.id, { unreadCount: 1 });
            console.log('✅ Chat marked as unread:', selectedChat.id, 'force_unread_until:', response.force_unread_until);
          } else {
            console.error('❌ Failed to mark chat as unread - API returned unsuccessful response:', response);
          }
        } catch (error: any) {
          const statusCode = error?.response?.status;
          const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';
          console.error('❌ Error marking chat as unread:', {
            statusCode,
            errorMessage,
            groupId: selectedChat.id,
            error
          });
        }
        break;
      case 'pin':
        try {
          const response = await pinChat(selectedChat.id);
          if (response && response.success) {
            updateChat(selectedChat.id, { isPinned: true });
            console.log('✅ Chat pinned successfully:', selectedChat.id);
          } else {
            console.error('❌ Failed to pin chat - API returned unsuccessful response:', response);
          }
        } catch (error: any) {
          const statusCode = error?.response?.status;
          const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';

          console.error('❌ Error pinning chat:', {
            statusCode,
            errorMessage,
            groupId: selectedChat.id,
            error
          });
        }
        break;
      case 'unpin':
        try {
          const response = await unpinChat(selectedChat.id);
          if (response && response.success) {
            updateChat(selectedChat.id, { isPinned: false });
            console.log('✅ Chat unpinned successfully:', selectedChat.id);
          } else {
            console.error('❌ Failed to unpin chat - API returned unsuccessful response:', response);
          }
        } catch (error: any) {
          const statusCode = error?.response?.status;
          const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';

          console.error('❌ Error unpinning chat:', {
            statusCode,
            errorMessage,
            groupId: selectedChat.id,
            error
          });
        }
        break;
      case 'mute':
        // The selected duration value will be passed back via onSelect
        break;
      case 'unmute':
        await handleUnmuteChat(selectedChat.id);
        break;
      case 'delete':
        if (selectedChat.isGroup) {
          const fullChat = chats[selectedChat.id];
          const isOwner = fullChat?.ownerId === currentUserId;

          if (isOwner) {
            setIsDeleteConfirmationVisible(true);
          } else {
            setIsLeaveGroupConfirmationVisible(true);
          }
        } else {
          setIsDeleteConfirmationVisible(true);
        }
        break;
      default:
        if (typeof action === 'string' && (
          action === '1hour' ||
          action === '8hours' ||
          action === '1day' ||
          action === '3days' ||
          action === 'forever' ||
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(action) // ISO timestamp pattern
        )) {
          handleMuteChat(selectedChat.id, action);
        }
        break;
    }
  }

  async function handleMuteChat(chatId: string, durationOrTimestamp: string) {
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
        console.log('✅ Chat muted successfully:', chatId);
      } else {
        console.error('❌ Failed to mute chat:', response);
      }
    } catch (error) {
      console.error('❌ Error muting chat:', error);
    }
  }

  async function handleUnmuteChat(chatId: string) {
    try {
      const response = await unmuteChat(chatId);

      if (response.success) {
        // Update chat state to reflect unmuted status
        updateChat(chatId, { isMuted: false });
        console.log('✅ Chat unmuted successfully:', chatId);
      } else {
        console.error('❌ Failed to unmute chat:', response);
      }
    } catch (error) {
      console.error('❌ Error unmuting chat:', error);
    }
  }

  function handleEditPress() {
    navigation.navigate('NewMessage');
  }

  function handleLinkPress(link: { id: string; title: string; url: string; sender?: string; icon?: string }) {
    // Navigate to Messages screen with link data
    if (link.sender) {
      // Find chat by sender name
      const chat = {};
      if (chat) {
        navigationRef.navigate('Messages', {
          userId: chat?.userId,
          timestamp: Date.now(),
          linkPreview: {
            url: link.url,
            title: link.title,
            description: '', // You can add description if available
            siteName: link.url.includes('wikipedia') ? 'Wikipedia' :
              link.url.includes('unsplash') ? 'Unsplash' :
                link.url.includes('slack') ? 'Slack API' :
                  link.url.includes('x.com') || link.url.includes('twitter') ? 'X' :
                    link.url.includes('ebay') ? 'eBay' :
                      link.url.includes('airbnb') ? 'Airbnb' : '',
            imageUrl: link.icon || null
          }
        });
      }
    } else {
      navigationRef.navigate('Messages', {
        userId: '',
        timestamp: Date.now(),
        linkPreview: {
          url: link.url,
          title: link.title,
          description: '',
          siteName: '',
          imageUrl: link.icon || null
        }
      });

    }
  }

  function handleLinkContextMenuAction(action: 'copy-link' | 'show-in-chat' | 'forward' | 'select') {
    if (!selectedLink) return;

    switch (action) {
      case 'copy-link':
        Clipboard.setString(selectedLink.url);
        setShowCopiedToast(true);
        break;
      case 'show-in-chat':
        handleLinkPress(selectedLink);
        break;
      case 'forward':
        // Show forward screen
        if (selectedLink) {
          setLinksToForward([selectedLink.id]);
          setIsForwardScreenVisible(true);
        }
        break;
      case 'select':
        // Toggle selection mode
        setIsLinkSelectionMode(true);
        setSelectedLinks(new Set());
        break;
    }
  }


  const renderLinksData = () => {
    return (
      <View style={{ flex: 1 }}>
        {isSearchFocused && searchText.trim() && renderMessageSearchResultsSection()}
        <View style={{ flex: 1, minHeight: 0 }}>
          <LinkContent
            isSelectionMode={isSelectionMode}
            selectedLinks={selectedLinks}
            setSelectedLinks={setSelectedLinks}
            handleLinkLongPress={handleLinkLongPress}
            filteredLinks={filteredLinks}
          />
        </View>
      </View>
    );
  };

  const renderVoiceData = () => {
    return (
      <View style={{ flex: 1 }}>
        {isSearchFocused && searchText.trim() && renderMessageSearchResultsSection()}
        <VoiceContent
          isPlaying={isPlaying}
          currentTrackId={currentTrackId}
          isSelectionMode={isSelectionMode}
          voiceListRef={voiceListRef}
          handlePlay={handlePlay}
          filteredVoiceChats={filteredVoiceChats}
          handleVoiceLongPress={handleVoiceLongPress}
          toggleVoiceSelection={toggleVoiceSelection}
          selectedVoices={selectedVoices}
          onPressAvatar={handlePressAvatar}
        />
      </View>
    );
  };

  const renderMessageSearchResultsSection = () => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: COLORS.brdrPrimaryDm, paddingVertical: 8 }}>
      {messageSearchLoading ? (
        <View className="py-4 items-center">
          <ActivityIndicator size="small" color={COLORS.primary} />
          <TextPrimary className="text-gray-400 text-sm mt-2">Searching messages...</TextPrimary>
        </View>
      ) : messageSearchError ? (
        <View className="px-4 py-2">
          <TextPrimary className="text-red-400 text-sm">{messageSearchError}</TextPrimary>
        </View>
      ) : filteredMessageSearchResultsByTab.length > 0 ? (
        <View className="px-4">
          <TextPrimary className="text-gray-400 text-xs mb-2">Messages</TextPrimary>
          {filteredMessageSearchResultsByTab.slice(0, 10).map((result) => (
            <TouchableOpacity
              key={`${result.chat.chat_id}-${result.message.id}`}
              activeOpacity={0.7}
              onPress={() => handleMessageSearchResultPress(result)}
              className="flex-row items-center py-2 border-b border-gray-700/50"
            >
              <Image
                source={{ uri: result.chat.display_avatar || result.message.sender_avatar }}
                className="w-10 h-10 rounded-full bg-gray-700"
              />
              <View className="flex-1 ml-3">
                <TextPrimary className="text-white font-medium" numberOfLines={1}>
                  {result.chat.display_name}
                </TextPrimary>
                <TextPrimary className="text-gray-400 text-sm" numberOfLines={1}>
                  {result.message.sender_name}: {result.message.content}
                </TextPrimary>
              </View>
            </TouchableOpacity>
          ))}
          {filteredMessageSearchResultsByTab.length > 10 && (
            <TextPrimary className="text-gray-500 text-xs mt-1">
              +{filteredMessageSearchResultsByTab.length - 10} more
            </TextPrimary>
          )}
        </View>
      ) : null}
    </View>
  );

  const renderFilesData = () => {
    return (
      <View style={{ flex: 1 }}>
        {isSearchFocused && searchText.trim() && renderMessageSearchResultsSection()}
        <FilesSearchResults
          searchText={searchText}
          onFilePress={handleFilePress}
          onFileLongPress={handleFileLongPress}
          isSelectionMode={isFileSelectionMode}
          selectedFiles={selectedFilesObj}
          onToggleSelection={(file: FileResult) => {
            setSelectedFilesObj(prev => {
              const exists = prev.find(f => f.id === file.id);
              if (exists) {
                return prev.filter(f => f.id !== file.id);
              } else {
                return [...prev, file];
              }
            });
          }}
        />
      </View>
    );
  };

  const renderMediaData = () => {
    return (
      <View style={{ flex: 1 }}>
        {isSearchFocused && searchText.trim() && renderMessageSearchResultsSection()}
        <MediaData
          searchText={searchText}
          chats={filteredChats}
          onChatPress={handleChatPress}
          activeTab={activeSearchTab}
          onTabChange={setActiveSearchTab}
        />
      </View>
    );
  };



  const isSearchMode = isSearchFocused && !!searchText.trim() && activeFilter === 'Chats';

  const searchSections: { title: string; key: string; data: (ChatItem | GlobalMessageSearchResult)[] }[] = useMemo(
    () =>
      [
        { title: 'CHATS AND CONTACTS', key: 'chats', data: filteredChats },
        { title: 'RECENT', key: 'recent', data: filteredMessageSearchResultsByTab },
      ].filter((section) => section.data.length > 0),
    [filteredChats, filteredMessageSearchResultsByTab]
  );

  const renderChatData = () => {
    return (
      <View className='flex-1' >
        {isPriorityMessage && !isSearchFocused && !searchText.trim() && (
          <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#FFFFFF0D', borderBottomWidth: 1, borderBottomColor: '#FFFFFF0D' }} className='flex-row px-4 py-2'>
            <TouchableOpacity
              onPress={() => setPriorityTab('all')}
              className={`py-1 px-4 rounded-[5px] mr-2 items-center justify-center ${priorityTab === 'all' ? 'bg-[#FFFFFF1A]' : 'bg-transparent'}`}
              activeOpacity={0.7}
            >
              <TextPrimary className={priorityTab === 'all' ? 'text-white' : 'text-gray-400'}>
                All
              </TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPriorityTab('priority')}
              className={`py-1 px-4 rounded-lg mr-2 items-center justify-center ${priorityTab === 'priority' ? 'bg-white/10' : 'bg-transparent'}`}
              activeOpacity={0.7}
            >
              <TextPrimary className={priorityTab === 'priority' ? 'text-white' : 'text-gray-400'}>
                Priority
              </TextPrimary>
            </TouchableOpacity>
          </View>
        )}

        {isSearchMode ? (
          <SectionList
            sections={searchSections}
            keyExtractor={(item) => {
              if ('id' in item) return item.id;
              return `${item.chat.chat_id}-${item.message.id}`;
            }}
            stickySectionHeadersEnabled={false}
            renderSectionHeader={({ section }) => (
              <View style={styles.searchSectionHeader}>
                <TextSecondary style={styles.searchSectionTitle}>{section.title}</TextSecondary>
                {section.key === 'recent' && messageSearchLoading && (
                  <View className="py-4 items-center">
                    <ActivityIndicator size="small" color={COLORS.primary} />
                    <TextPrimary className="text-gray-400 text-sm mt-2">Searching messages...</TextPrimary>
                  </View>
                )}
                {section.key === 'recent' && messageSearchError && !messageSearchLoading && (
                  <View className="px-4 py-2">
                    <TextPrimary className="text-red-400 text-sm">{messageSearchError}</TextPrimary>
                  </View>
                )}
                {section.key === 'recent' && !messageSearchLoading && !messageSearchError && section.data.length === 0 && (
                  <View className="px-4 py-2 items-center justify-center">
                    <TextPrimary className="text-gray-400 text-sm">No messages found</TextPrimary>
                  </View>
                )}
              </View>
            )}
            renderItem={({ item, section }) => {
              if (section.key === 'chats') {
                const chatItem = item as ChatItem;
                return (
                  <View
                    ref={(ref) => {
                      if (ref) {
                        itemRefs.current.set(chatItem.id, ref);
                      } else {
                        itemRefs.current.delete(chatItem.id);
                      }
                    }}
                  >
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => {
                        if (isChatSelectionMode) {
                          handleChatSelect(chatItem.id);
                        } else {
                          handleChatPress(chatItem.id, chatItem);
                        }
                      }}
                      onLongPress={() => {
                        if (isChatSelectionMode) {
                          handleChatSelect(chatItem.id);
                        } else {
                          const ref = itemRefs.current.get(chatItem.id);
                          if (ref && typeof ref.measure === 'function') {
                            try {
                              ref.measure((x, y, width, height, pageX, pageY) => {
                                setMenuPosition({ x: pageX, y: pageY, width });
                                handleChatLongPress(chatItem);
                              });
                            } catch (error) {
                              console.warn('Error measuring chat item:', error);
                              handleChatLongPress(chatItem);
                            }
                          } else {
                            handleChatLongPress(chatItem);
                          }
                        }
                      }}
                    >
                      <ChatListItem
                        chat={chatItem}
                        isSelectionMode={isChatSelectionMode}
                        isSelected={selectedChatIds.has(chatItem.id)}
                        onSelectPress={() => handleChatSelect(chatItem.id)}
                        isPriority={chatItem.isPriority}
                        isPriorityTab={priorityTab === 'priority'}
                        isSearchMode={isSearchMode}
                      />
                    </TouchableOpacity>
                  </View>
                );
              }
              return (
                <GlobalMessageSearchRow
                  result={item as GlobalMessageSearchResult}
                  searchTerm={searchText.trim()}
                  onPress={handleMessageSearchResultPress}
                />
              );
            }}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View className={isPriorityMessage ? 'flex-1' : 'flex-1 mt-4'}>
            {((isLoadingChats && chatsList.length === 0) || (filteredChats.length === 0 && chatsList.length === 0 && !hasAttemptedLoadRef.current)) ? (
              <View className='flex-1'>
                <ChatListSkeleton count={8} />
              </View>
            ) : (
              <FlashList
                data={filteredChats}
                showsVerticalScrollIndicator={false}
                keyExtractor={item => item.id}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    tintColor={COLORS.primary}
                    colors={[COLORS.primary]}
                  />
                }
                renderItem={({ item }) => (
                  <View
                    ref={(ref) => {
                      if (ref) {
                        itemRefs.current.set(item.id, ref);
                      } else {
                        itemRefs.current.delete(item.id);
                      }
                    }}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => {
                        if (isChatSelectionMode) {
                          handleChatSelect(item.id);
                        } else {
                          handleChatPress(item.id, item);
                        }
                      }}
                      onLongPress={() => {
                        if (isChatSelectionMode) {
                          handleChatSelect(item.id);
                        } else {
                          const ref = itemRefs.current.get(item.id);
                          if (ref && typeof ref.measure === 'function') {
                            try {
                              ref.measure((x, y, width, height, pageX, pageY) => {
                                setMenuPosition({ x: pageX, y: pageY, width });
                                handleChatLongPress(item);
                              });
                            } catch (error) {
                              console.warn('Error measuring chat item:', error);
                              handleChatLongPress(item);
                            }
                          } else {
                            handleChatLongPress(item);
                          }
                        }
                      }}>
                      <ChatListItem
                        chat={item}
                        isSelectionMode={isChatSelectionMode}
                        isSelected={selectedChatIds.has(item.id)}
                        onSelectPress={() => handleChatSelect(item.id)}
                        isPriority={item.isPriority}
                        isPriorityTab={priorityTab === 'priority'}
                      />
                    </TouchableOpacity>
                  </View>
                )}
                contentContainerStyle={{ paddingBottom: 20 }}
              />
            )}
          </View>
        )}
      </View>
    )
  }

  return (
    <View className='flex-1 bg-primary-bg'>
      <ChatsHeader
        onEditPress={handleEditPress}
        isSelectionMode={isChatSelectionMode}
        onCancelSelection={handleCancelSelection}
        onDeleteSelected={handleBulkDeleteSelected}
        onPinUnpinSelected={handlePinUnpinSelected}
        onForwardSelected={handleForwardSheet}
        selectedCount={selectedChatIds.size}
        showDeleteButton={!hasGroupChatSelected && selectedChatIds.size > 0}
        hasPinnedChats={allSelectedChatsArePinned}
      />

      <View className='px-4 pt-4'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchChange}
          onFocus={handleSearchFocus}
          onCancel={handleSearchCancel}
          showCancelButton={isSearchFocused}
        />
      </View>

      {isSearchFocused && <ChatFilters activeFilter={activeFilter} onFilterChange={handleFilterChange} />}

      {activeVoiceMessage && (
        <View>
          <ShowVoiceMessage
            name={activeVoiceMessage.name}
            isPlaying={isPlaying}
            onTogglePlay={() => handlePlay(activeVoiceMessage)}
            onClose={handleCloseVoiceMessage}
          />
        </View>
      )}

      {activeFilter === 'Chats' && renderChatData()}
      {activeFilter === 'Links' && renderLinksData()}
      {activeFilter === 'Voice' && renderVoiceData()}
      {activeFilter === 'Media' && renderMediaData()}
      {activeFilter === 'Files' && renderFilesData()}
      <ChatContextMenu
        visible={isContextMenuVisible}
        onClose={() => {
          setIsContextMenuVisible(false);
          setMenuPosition(null);
        }}
        onSelect={handleContextMenuAction}
        isPinned={selectedChat?.isPinned}
        isMuted={selectedChat?.isMuted}
        hasUnread={!!selectedChat?.unreadCount && selectedChat.unreadCount > 0}
        isGroup={selectedChat?.isGroup}
        deleteText={
          selectedChat?.isGroup && currentUserId
            ? (() => {
              // Get full chat from Redux to access ownerId
              const fullChat = chats[selectedChat.id];
              const isOwner = fullChat?.ownerId === currentUserId;
              return isOwner ? 'Delete' : 'Leave Group';
            })()
            : 'Delete'
        }
        position={menuPosition || undefined}
        chatItemPreview={
          selectedChat ? (
            <ChatListItem
              chat={selectedChat}
              isSelectionMode={false}
              isSelected={true}
              isPriority={selectedChat.isPriority}
              isPriorityTab={priorityTab === 'priority'}
            />
          ) : null
        }
      />

      <DeleteChatConfirmation
        visible={isDeleteConfirmationVisible}
        onClose={() => {
          setIsDeleteConfirmationVisible(false);
          setSelectedChat(null);
        }}
        onConfirm={async () => {
          if (selectedChat) {
            const chatIdToDelete = selectedChat.id;
            setIsDeletingChats(true);
            try {
              // Check if this is a group and user is the owner
              const fullChat = chats[chatIdToDelete];
              const isGroup = selectedChat.isGroup;
              const isOwner = isGroup && fullChat?.ownerId === currentUserId;

              if (isGroup && isOwner) {
                // Owner deleting a group - use deleteGroup API
                console.log('🗑️ Attempting to delete group:', chatIdToDelete);
                const response = await deleteGroup(chatIdToDelete);

                if (response && response.success) {
                  removeChat(chatIdToDelete);
                  console.log('✅ Group deleted successfully:', chatIdToDelete);
                  showSuccessToast('Group deleted successfully');
                } else {
                  console.error('❌ Failed to delete group - API returned unsuccessful response:', response);
                  Alert.alert('Error', 'Failed to delete group. Please try again.');
                }
              } else {
                // Direct chat or non-owner - use deleteChatFromMyList API
                console.log('🗑️ Attempting to delete chat from my list:', chatIdToDelete);
                const response = await deleteChatFromMyList(chatIdToDelete);

                if (response && response.success) {
                  removeChat(chatIdToDelete);
                  console.log('✅ Chat deleted from my list successfully:', chatIdToDelete);
                } else {
                  console.error('❌ Failed to delete chat - API returned unsuccessful response:', response);
                  Alert.alert('Error', 'Failed to delete chat. Please try again.');
                }
              }
            } catch (error: any) {
              const statusCode = error?.response?.status;
              const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';

              const fullChat = chats[chatIdToDelete];
              const isGroup = selectedChat.isGroup;
              const isOwner = isGroup && fullChat?.ownerId === currentUserId;

              if (isGroup && isOwner) {
                console.error('❌ Error deleting group:', {
                  statusCode,
                  errorMessage,
                  groupId: chatIdToDelete,
                  error
                });

                if (statusCode === 403) {
                  Alert.alert('Cannot Delete', errorMessage || 'Only the creator can delete the group.');
                } else if (statusCode === 404) {
                  Alert.alert('Group Not Found', errorMessage || 'The group does not exist.');
                } else {
                  Alert.alert('Error', errorMessage || 'Failed to delete group. Please try again.');
                }
              } else {
                console.error('❌ Error deleting chat from my list:', {
                  statusCode,
                  errorMessage,
                  groupId: chatIdToDelete,
                  error
                });

                if (statusCode === 403) {
                  Alert.alert('Cannot Delete', errorMessage || 'You must leave the group first before deleting it from your list.');
                } else {
                  Alert.alert('Error', errorMessage || 'Failed to delete chat. Please try again.');
                }
              }
            } finally {
              setIsDeletingChats(false);
              setIsDeleteConfirmationVisible(false);
              setSelectedChat(null);
            }
          }
        }}
        chatName={selectedChat?.name || ''}
        chatAvatar={
          selectedChat && !selectedChat.isGroup && selectedChat.otherUserAvatar
            ? selectedChat.otherUserAvatar
            : (selectedChat?.avatar || '')
        }
        isGroup={selectedChat?.isGroup || false}
      />
      <LeaveGroupConfirmation
        visible={isLeaveGroupConfirmationVisible}
        onClose={() => {
          setIsLeaveGroupConfirmationVisible(false);
          setSelectedChat(null);
        }}
        onConfirm={async () => {
          if (selectedChat) {
            const groupIdToLeave = selectedChat.id;
            setIsDeletingChats(true);
            try {
              console.log('👋 Attempting to leave group:', groupIdToLeave);
              const response = await leaveGroup(groupIdToLeave);

              if (response && response.success) {
                console.log('✅ Successfully left group:', groupIdToLeave);
                Alert.alert('Success', 'Group left successfully.', [
                  {
                    text: 'OK',
                    onPress: () => {
                      removeChat(groupIdToLeave);
                      setIsLeaveGroupConfirmationVisible(false);
                      setSelectedChat(null);
                    },
                  },
                ]);
              } else {
                console.error('❌ Failed to leave group - API returned unsuccessful response:', response);
                Alert.alert('Error', 'Failed to leave group. Please try again.');
              }
            } catch (error: any) {
              const statusCode = error?.response?.status;
              const errorMessage =
                error?.response?.data?.error ||
                error?.response?.data?.message ||
                error?.message ||
                'Failed to leave group. Please try again.';

              console.error('❌ Error leaving group:', {
                statusCode,
                errorMessage,
                groupId: groupIdToLeave,
                error
              });

              if (statusCode === 403) {
                Alert.alert('Cannot Leave Group', errorMessage);
              } else if (statusCode === 404) {
                Alert.alert('Group Not Found', errorMessage);
              } else {
                Alert.alert('Cannot Leave Group', errorMessage);
              }
            } finally {
              setIsDeletingChats(false);
              setIsLeaveGroupConfirmationVisible(false);
              setSelectedChat(null);
            }
          }
        }}
        groupName={selectedChat?.name || ''}
        groupAvatar={selectedChat?.avatar || ''}
      />

      <LinkContextMenu
        visible={linkContextMenuVisible}
        onClose={() => {
          setLinkContextMenuVisible(false);
          setSelectedLink(null);
          setLinkContextMenuPosition(null);
        }}
        onSelect={handleLinkContextMenuAction}
        position={linkContextMenuPosition || undefined}
      />

      <HapticTouchMenu
        visible={isLinkActionSheetVisible}
        position={linkMenuPosition || undefined}
        onClose={() => {
          setIsLinkActionSheetVisible(false);
          setSelectedLink(null);
          setSelectedLinkContact(null);
          setLinkMenuPosition(null);
          setSelectedVoices([]);
          setSelectedVoice(null);
          setSelectedFilesObj([]);
        }}
        onCopy={handleCopyLink}
        onShowInChat={handleShowInChat}
        onForward={handleForwardSheet}
        onSelect={handleSelect}
        showAll={activeFilter === 'Links' ? true : false}
      />

      <View style={styles.toastPosition}>
        <CopiedToast
          visible={showCopiedToast}
          onDismiss={() => setShowCopiedToast(false)}
        />
      </View>

      {/* Mock data commented out – use real data only (except Links tab) */}
      <SocialMediaModal ref={sheetRef} chats={[]} />

      <ForwardActionSheet
        ref={bottomSheetRef}
        selectedVoices={selectedVoices}
        onSendSuccess={() => {
          setActiveFilter('Chats');
          setIsSearchFocused(false);
          setSearchText('');
          Keyboard.dismiss();
        }}
        navigation={navigation}
      />

      {/* {(isSelectionMode || isFileSelectionMode || isChatSelectionMode) && (
        <BottomSelectionBar
          handleDeleteSelected={handleBulkDeleteSelected}
          handleUploadSelected={handleOpenSheet}
          handleForwardSelected={handleForwardSheet}
          showDeleteIcon={!hasGroupChatSelected}
        />
      )} */}

      {/* Forward Screen Modal */}
      <ForwardScreen
        visible={isForwardScreenVisible}
        onClose={() => {
          setIsForwardScreenVisible(false);
          setLinksToForward([]);
        }}
        onSend={handleForwardSend}
        title='Forward'
        contacts={shareableLoading ? null : (shareableContacts ?? [])}
      />
      {isDeletingChats && <SmallLoadingModal />}
    </View>
  );
}

const styles = StyleSheet.create({
  toastPosition: {
    position: 'absolute',
    bottom: 400,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  searchSectionHeader: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: COLORS.primaryBg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.brdrPrimaryDm,
  },
  searchSectionTitle: {
    textTransform: 'uppercase',
    color: '#FFFFFF66',
  },
});

export default ChatsScreen;
