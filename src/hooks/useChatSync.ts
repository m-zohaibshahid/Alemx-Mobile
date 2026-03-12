import { useState, useCallback, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import { getCurrentUser } from 'services/chat/users';
import useUser from 'store/user';
import { chatWebSocket } from 'services/chat';
import { setWebSocketConnected, updateGroupPermissions, updateGroupAdminStatus, removeMemberFromGroup, addMemberToGroup, updateChat, addChat, addMessage, updateMessage, removeMessage, setMessageDownloading, setChats, setMessages } from 'store/redux/chatSlice';
import { useLoadChats } from './useLoadChats';
import { getChatCacheFromStorage } from 'lib/storage/chatCacheStorage';
import { convertWebSocketMessageToRedux } from 'services/chat/socket-message-utils';
import store from 'store/redux/store';
import { parseUTCTimestamp } from 'lib/utils/date';
import { markMessageAsDelivered } from 'services/chat/read-receipts';
import type { Chat } from 'store/redux/chatSlice';
import { downloadReceivedFileToDevice } from 'lib/utils/downloadChatFileToDevice';

/**
 * Hook to sync user with chat API and initialize WebSocket connection
 */
export function useChatSync() {
  const dispatch = useDispatch();
  const user = useUser(state => state.user);
  const { loadChats } = useLoadChats();
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSynced, setIsSynced] = useState(false);
  const [syncError, setSyncError] = useState<Error | null>(null);
  const hasSyncedRef = useRef(false); // Track if sync has been called

  /**
   * Sync user with chat API (only called once)
   */
  const sync = useCallback(async () => {
    if (!user) {
      console.warn('⚠️ Cannot sync: User not logged in');
      return;
    }
  
    // Prevent multiple syncs
    if (hasSyncedRef.current || isSynced || isSyncing) {
      console.log('⏭️ Sync skipped (already synced or in progress)');
      return;
    }
  
    hasSyncedRef.current = true;
    setIsSyncing(true);
    setSyncError(null);
  
    const connectWs = async () => {
      try {
        await chatWebSocket.connect();
        dispatch(setWebSocketConnected(true));
        console.log('✅ WebSocket connected');
      } catch (err) {
        console.error('❌ WebSocket connection failed:', err);
        dispatch(setWebSocketConnected(false));
      }
    };
  
    try {
      const cache = getChatCacheFromStorage();
      if (cache?.chatsList?.length) {
        const chatArray = Object.values(cache.chats).filter((c) => c && cache.chatsList.includes(c.id));
        if (chatArray.length) {
          dispatch(setChats(chatArray));
          cache.chatsList.forEach((chatId) => {
            const msgMap = cache.messages?.[chatId];
            const order = cache.messagesOrder?.[chatId];
            if (msgMap && order?.length) {
              const messagesArray = order.map((id) => msgMap[id]).filter(Boolean);
              if (messagesArray.length) dispatch(setMessages({ chatId, messages: messagesArray }));
            }
          });
        }
      }

  
      const response = await getCurrentUser();
  
      if (!response?.success || !response.user) {
        throw new Error('User not found');
      }
  
      setIsSynced(true);
      await connectWs();
  
    } catch (error) {
      console.error('❌ Sync failed:', error);
      setIsSynced(false);
      setSyncError(error instanceof Error ? error : new Error('Unknown sync error'));
  
      hasSyncedRef.current = false;
    } finally {
      setIsSyncing(false);
    }
  }, [user, isSynced, isSyncing, dispatch]);
  

  /**
   * Reset sync state (useful for logout)
   */
  const resetSync = useCallback(() => {
    setIsSynced(false);
    setSyncError(null);
    setIsSyncing(false);
    hasSyncedRef.current = false; // Reset ref so sync can be called again
    chatWebSocket.disconnect();
    dispatch(setWebSocketConnected(false));
  }, [dispatch]);

  const currentUserId = user?.user_id ?? user?.id ?? null;

  useEffect(() => {
    const unsubConnected = chatWebSocket.on('connected', () => {
      dispatch(setWebSocketConnected(true));
      // Sync delivery for last message per chat only when not already read (avoid sending for read messages)
      const state = store.getState().chat;
      const uid = currentUserId;
      (state.chatsList || []).forEach((chatId: string) => {
        const chat = state.chats?.[chatId];
        if (
          chat?.lastMessageSenderId !== uid &&
          chat?.lastMessageId &&
          chat?.lastMessageStatus !== 'READ'
        ) {
          markMessageAsDelivered(chatId, chat.lastMessageId).catch(() => {});
        }
      });
    });
    const unsubDisconnected = chatWebSocket.on('disconnected', () => {
      dispatch(setWebSocketConnected(false));
    });
    const unsubPermissionsUpdated = chatWebSocket.on('permissions_updated', (event) => {
      if (event.type === 'permissions_updated') {
        dispatch(updateGroupPermissions({
          groupId: event.group_id,
          permissions: event.permissions,
          replacePermissions: true,
        }));
      }
    });
    const unsubGroupInfoUpdated = chatWebSocket.on('group_info_updated', (event) => {
      if (event.type === 'group_info_updated') {
        dispatch(updateChat({
          id: event.group_id,
          name: event.name ?? undefined,
          description: event.description ?? undefined,
          avatar: event.avatar ?? undefined,
          updatedAt: event.updated_at ? new Date(event.updated_at).getTime() : undefined,
        }));
      }
    });
    const unsubSlowModeUpdated = chatWebSocket.on('slow_mode_updated', (event) => {
      if (event.type === 'slow_mode_updated') {
        dispatch(updateGroupPermissions({
          groupId: event.group_id,
          slow_mode: { enabled: event.enabled, seconds: event.seconds },
        }));
      }
    });
    const unsubReactionsUpdated = chatWebSocket.on('reactions_updated', (event) => {
      if (event.type === 'reactions_updated') {
        dispatch(updateGroupPermissions({
          groupId: event.group_id,
          reactions: { enabled: event.reactions_enabled, mode: event.reactions_mode },
        }));
      }
    });
    const unsubAdminPromoted = chatWebSocket.on('admin_promoted', (event) => {
      if (event.type === 'admin_promoted') {
        dispatch(updateGroupAdminStatus({
          groupId: event.group_id,
          userId: event.user_id,
          isAdmin: true,
        }));
      }
    });
    const unsubAdminDemoted = chatWebSocket.on('admin_demoted', (event) => {
      if (event.type === 'admin_demoted') {
        dispatch(updateGroupAdminStatus({
          groupId: event.group_id,
          userId: event.user_id,
          isAdmin: false,
        }));
      }
    });
    const unsubMemberRemoved = chatWebSocket.on('member_removed', (event) => {
      if (event.type !== 'member_removed') return;
      const groupId = event.group_id;
      console.log(event, 'event');
      
      const removedIds = event.removed_user_ids;
      if (removedIds?.length) {
        removedIds.forEach(userId => {
          dispatch(removeMemberFromGroup({ groupId, userId }));
        });
      } else {
        const userId = event.user_id ?? currentUserId;
        if (userId) {
          dispatch(removeMemberFromGroup({ groupId, userId }));
        }
      }
      loadChats(true);
    });
    const unsubMemberAdded = chatWebSocket.on('member_added', (event) => {
      if (event.type === 'member_added' && event.user_id) {
        console.log(event, 'event');

        dispatch(addMemberToGroup({
          groupId: event.group_id,
          userId: event.user_id,
        }));
        // Refetch chat list so list (e.g. member count) is updated from API
        loadChats(true);
      } 
    });
    // ✅ Real-time Notifications (Likes, Comments, Follows, etc.)
    const handleNotification = () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
    };

    const notificationEvents: WebSocketEventType[] = [
      'notification',
      'new_notification',
      'like',
      'comment',
      'follow',
      'follow_request',
      'post_like',
      'post_comment',
      'story_like',
      'story_comment',
      'mention',
      'notification_read'
    ];

    const notificationUnsubs = notificationEvents.map(event => 
      chatWebSocket.on(event, handleNotification)
    );

    return () => {
      unsubConnected();
      unsubDisconnected();
      unsubPermissionsUpdated();
      unsubGroupInfoUpdated();
      unsubSlowModeUpdated();
      unsubReactionsUpdated();
      unsubAdminPromoted();
      unsubAdminDemoted();
      unsubMemberRemoved();
      unsubMemberAdded();
      notificationUnsubs.forEach(unsub => unsub());
    };
  }, [dispatch, currentUserId, loadChats]);

  // Global message handlers: keep Redux (chats + messages) updated regardless of current screen
  useEffect(() => {
    const unsubMessage = chatWebSocket.on('message', (event) => {
      if (event.type !== 'message') return;
      const message = event.message;
      const chatId = message.chat_group_id;
      const isFromCurrentUser = currentUserId && message.sender_id === currentUserId;
      const chats = store.getState().chat.chats;
      const existingChat = chats[chatId];

      if (!existingChat) {
        const inferredGroupType = (message as any).group_type;
        const inferredGroupName =
          (message as any).group_name ||
          (message as any).sender_name ||
          (message as any).chat_name ||
          message.sender_username ||
          'New Chat';
        const inferredGroupAvatar =
          (message as any).group_avatar ||
          (message as any).chat_avatar ||
          message.sender_avatar;
        const lastSender = isFromCurrentUser
          ? 'You'
          : ((message as any).sender_name || message.sender_username || 'Unknown User');
        const msgType = message.message_type || (message as any).type || 'TEXT';
        const msgTypeUc = (msgType && typeof msgType === 'string' ? msgType.toUpperCase() : msgType) as string;
        const isMedia = msgTypeUc === 'IMAGE' || msgTypeUc === 'VIDEO' || msgTypeUc === 'FILE' || msgTypeUc === 'AUDIO';
        const lastMessageDisplay =
          message.content && String(message.content).trim()
            ? message.content
            : isMedia
              ? (msgTypeUc === 'IMAGE' ? 'Photo' : msgTypeUc === 'VIDEO' ? 'Video' : msgTypeUc === 'AUDIO' ? 'Voice message' : 'Attachment')
              : message.content || '';
        const newChat: Chat = {
          id: chatId,
          name: inferredGroupName,
          avatar: inferredGroupAvatar,
          lastMessage: lastMessageDisplay,
          lastMessageId: message.id,
          lastMessageTime: parseUTCTimestamp(message.created_at),
          lastMessageStatus: isFromCurrentUser ? 'SENT' : undefined,
          lastMessageSenderId: message.sender_id,
          lastSender,
          messageType: msgTypeUc as Chat['messageType'],
          unreadCount: isFromCurrentUser ? 0 : 1,
          isPinned: false,
          isMuted: false,
          isGroup: inferredGroupType ? inferredGroupType !== 'DIRECT' : false,
          members: undefined,
          createdAt: parseUTCTimestamp(message.created_at),
          updatedAt: parseUTCTimestamp(message.created_at),
        };
        dispatch(addChat(newChat));
        const reduxMessage = convertWebSocketMessageToRedux(message, currentUserId);
        dispatch(addMessage(reduxMessage));
        if (!isFromCurrentUser) {
          markMessageAsDelivered(chatId, message.id).catch(() => {});
        }
        if (!isFromCurrentUser && (message.message_type || (message as any).type || 'TEXT').toString().toUpperCase() === 'FILE') {
          const firstAtt = message.attachments?.[0];
          const url = message.file_url ?? firstAtt?.url;
          const fileName =
            message.file_name ??
            firstAtt?.file_name ??
            (typeof firstAtt?.metadata === 'object' ? firstAtt?.metadata?.file_name : undefined) ??
            (url ? url.split('/').pop() : undefined) ??
            'file';
          const mediaId = message.media_ids?.[0];
          const mimeType = firstAtt?.mime_type;
          if (url || mediaId) {
            dispatch(setMessageDownloading({ messageId: message.id, downloading: true }));
            downloadReceivedFileToDevice({ url, fileName, mimeType, mediaId })
              .then(() => {
                dispatch(setMessageDownloading({ messageId: message.id, downloading: false }));
              })
              .catch(err => {
                dispatch(setMessageDownloading({ messageId: message.id, downloading: false }));
                console.warn('Auto-download file failed', message.id, err);
              });
          }
        }
        return;
      }

      const reduxMessage = convertWebSocketMessageToRedux(message, currentUserId);
      dispatch(addMessage(reduxMessage));

      const msgType = message.message_type || (message as any).type || 'TEXT';
      const msgTypeUc = (msgType && typeof msgType === 'string' ? msgType.toUpperCase() : msgType) as string;
      const isMedia = msgTypeUc === 'IMAGE' || msgTypeUc === 'VIDEO' || msgTypeUc === 'FILE' || msgTypeUc === 'AUDIO';
      const lastMessageDisplay =
        message.content && String(message.content).trim()
          ? message.content
          : isMedia
            ? (msgTypeUc === 'IMAGE' ? 'Photo' : msgTypeUc === 'VIDEO' ? 'Video' : msgTypeUc === 'AUDIO' ? 'Voice message' : 'Attachment')
            : message.content || '';
      const updates: Record<string, unknown> = {
        lastMessage: lastMessageDisplay,
        lastMessageId: message.id,
        lastMessageTime: parseUTCTimestamp(message.created_at),
        updatedAt: parseUTCTimestamp(message.created_at),
        lastMessageSenderId: message.sender_id,
        messageType: msgTypeUc,
      };
      if (isFromCurrentUser) {
        updates.lastSender = 'You';
      } else {
        updates.lastSender = (message as any).sender_name || message.sender_username || 'Unknown User';
        updates.unreadCount = (chats[chatId]?.unreadCount || 0) + 1;
      }
      if (isFromCurrentUser) {
        updates.lastMessageStatus = 'SENT';
      } else {
        updates.lastMessageStatus = undefined;
      }
      dispatch(updateChat({ id: chatId, ...updates }));

      if (!isFromCurrentUser) {
        markMessageAsDelivered(chatId, message.id).catch(() => {});
      }

      if (!isFromCurrentUser) {
        const firstAtt = message.attachments?.[0];
        const url = message.file_url ?? firstAtt?.url;
        const fileName =
          message.file_name ??
          firstAtt?.file_name ??
          (typeof firstAtt?.metadata === 'object' ? firstAtt?.metadata?.file_name : undefined) ??
          (url ? url.split('/').pop() : undefined) ??
          'file';
        const mediaId = message.media_ids?.[0];
        const mimeType = firstAtt?.mime_type;
        if (url || mediaId) {
          dispatch(setMessageDownloading({ messageId: message.id, downloading: true }));
          downloadReceivedFileToDevice({ url, fileName, mimeType, mediaId })
            .then(() => {
              dispatch(setMessageDownloading({ messageId: message.id, downloading: false }));
            })
            .catch(err => {
              dispatch(setMessageDownloading({ messageId: message.id, downloading: false }));
              console.warn('Auto-download file failed', message.id, err);
            });
        }
      }
    });

    const unsubMessageSent = chatWebSocket.on('message_sent', (event) => {
      if (event.type !== 'message_sent') return;
      const message = event.message;
      const chatId = message.chat_group_id;
      const isFromCurrentUser = currentUserId && message.sender_id === currentUserId;
      const chats = store.getState().chat.chats;
      const existingChat = chats[chatId];

      const msgTypeSent = message.message_type || (message as any).type || 'TEXT';
      if (!existingChat && isFromCurrentUser) {
        const newChat: Chat = {
          id: chatId,
          name: 'New Chat',
          avatar: undefined,
          lastMessage: message.content,
          lastMessageId: message.id,
          lastMessageTime: parseUTCTimestamp(message.created_at),
          lastMessageStatus: (message.status || 'SENT') as 'SENT' | 'DELIVERED' | 'READ',
          lastMessageSenderId: message.sender_id,
          messageType: msgTypeSent,
          unreadCount: 0,
          isPinned: false,
          isMuted: false,
          isGroup: false,
          members: undefined,
          createdAt: new Date(message.created_at).getTime(),
          updatedAt: new Date(message.created_at).getTime(),
        };
        dispatch(addChat(newChat));
      }
      if (isFromCurrentUser) {
        const reduxMessage = convertWebSocketMessageToRedux(message, currentUserId);
        if (message.status) {
          reduxMessage.status = message.status;
          reduxMessage.isRead = message.status === 'READ';
        }
        dispatch(addMessage(reduxMessage));
        dispatch(updateChat({
          id: chatId,
          lastMessageId: message.id,
          lastMessageStatus: (message.status || 'SENT') as 'SENT' | 'DELIVERED' | 'READ',
          lastMessage: message.content,
          lastMessageSenderId: message.sender_id,
          lastSender: 'You',
          messageType: msgTypeSent,
          lastMessageTime: parseUTCTimestamp(message.created_at),
          updatedAt: new Date(message.created_at).getTime(),
        }));
      }
    });

    return () => {
      unsubMessage();
      unsubMessageSent();
    };
  }, [dispatch, currentUserId]);

  // Global handlers for all other message-related events (delivered, read, edited, deleted, pinned, reactions)
  useEffect(() => {
    const getChat = (chatId: string) => store.getState().chat.chats[chatId];
    const getChatMessages = (chatId: string) => {
      const { messages, messagesOrder } = store.getState().chat;
      const order = messagesOrder[chatId] || [];
      return order.map((id: string) => messages[chatId]?.[id]).filter(Boolean);
    };

    const unsubDelivered = chatWebSocket.on('message_delivered', (event) => {
      if (event.type !== 'message_delivered') return;
      const ev = event as { type: 'message_delivered'; message_id: string; group_id: string };
      const chatId = ev.group_id;
      const state = store.getState().chat;
      const existing = state.messages[chatId]?.[ev.message_id];
      if (existing?.status === 'READ' || existing?.isRead) return;
      dispatch(updateMessage({ chatId, id: ev.message_id, status: 'DELIVERED', isRead: false }));
      const chat = getChat(chatId);
      if (chat?.lastMessageId === ev.message_id) {
        dispatch(updateChat({ id: chatId, lastMessageStatus: 'DELIVERED' }));
      }
    });

    const unsubDeliveredAck = chatWebSocket.on('message_delivered_ack', (event) => {
      if (event.type !== 'message_delivered_ack') return;
      const ev = event as { type: 'message_delivered_ack'; message_id: string };
      const state = store.getState().chat;
      for (const chatId of Object.keys(state.messages)) {
        const existing = state.messages[chatId]?.[ev.message_id];
        if (existing) {
          if (existing.status === 'READ' || existing.isRead) break;
          dispatch(updateMessage({ chatId, id: ev.message_id, status: 'DELIVERED', isRead: false }));
          const chat = getChat(chatId);
          if (chat?.lastMessageId === ev.message_id) {
            dispatch(updateChat({ id: chatId, lastMessageStatus: 'DELIVERED' }));
          }
          break;
        }
      }
    });

    const unsubRead = chatWebSocket.on('message_read', (event) => {
      if (event.type !== 'message_read') return;
      const e = event as { type: 'message_read'; message_id: string; user_id: string; username?: string; name?: string; userImage?: string; read_at: string; group_id?: string };
      const { message_id, user_id, group_id } = e;
      const state = store.getState().chat;
      const chatIdsToProcess = group_id ? [group_id] : Object.keys(state.messages).filter((cid) => state.messages[cid]?.[message_id]);

      chatIdsToProcess.forEach((chatId) => {
        const chat = getChat(chatId);
        const messages = getChatMessages(chatId);
        const messageInChat = messages.find((m: any) => m.id === message_id);
        if (!messageInChat) return;

        const isGroup = !!chat?.isGroup;
        const memberCount = chat?.members?.length ?? 0;
        const expectedReadCount = isGroup && memberCount > 0 ? memberCount - 1 : 1;
        const newReceipt = { user_id, username: e.username ?? '', name: e.name ?? undefined, userImage: e.userImage, read_at: e.read_at };

        if (messageInChat.senderId === currentUserId && user_id !== currentUserId) {
          const existingReceipts = messageInChat.readReceipts || [];
          const hasReceipt = existingReceipts.some((r: any) => String(r.user_id) === String(user_id));
          const newReceipts = hasReceipt ? existingReceipts : [...existingReceipts, newReceipt];
          const allRead = newReceipts.length >= expectedReadCount;
          dispatch(updateMessage({ chatId, id: message_id, readReceipts: newReceipts, status: allRead ? 'READ' : messageInChat.status, isRead: allRead }));

          const sortedMessages = [...messages].sort((a: any, b: any) => a.timestamp - b.timestamp);
          const readMessageTimestamp = messageInChat.timestamp;
          sortedMessages.forEach((msg: any) => {
            if (msg.senderId === currentUserId && msg.isSent && msg.timestamp <= readMessageTimestamp && msg.id !== message_id) {
              const er = msg.readReceipts || [];
              const hasR = er.some((r: any) => String(r.user_id) === String(user_id));
              const nr = hasR ? er : [...er, newReceipt];
              const allReadMsg = nr.length >= expectedReadCount;
              dispatch(updateMessage({ chatId, id: msg.id, readReceipts: nr, status: allReadMsg ? 'READ' : msg.status, isRead: allReadMsg }));
            }
          });

          if (chat && allRead && chat.lastMessageId === message_id) {
            dispatch(updateChat({ id: chatId, unreadCount: 0, lastMessageStatus: 'READ' }));
          } else if (chat && chat.lastMessageSenderId === currentUserId && !isGroup) {
            dispatch(updateChat({ id: chatId, lastMessageStatus: 'READ' }));
          }
        } else if (user_id === currentUserId && !messageInChat.isSent) {
          dispatch(updateMessage({ chatId, id: message_id, isRead: true }));
          dispatch(updateChat({ id: chatId, unreadCount: 0 }));
        }
      });
    });

    const unsubEdited = chatWebSocket.on('message_edited', (event) => {
      if (event.type !== 'message_edited') return;
      const e = event as { type: 'message_edited'; message: { id: string; chat_group_id: string; content: string; is_edited: boolean; updated_at: string } };
      const { message } = e;
      const chatId = message.chat_group_id;
      const messageId = message.id;
      dispatch(updateMessage({ chatId, id: messageId, content: message.content, isEdited: message.is_edited }));
    });

    const unsubDeleted = chatWebSocket.on('message_deleted', (event) => {
      if (event.type !== 'message_deleted') return;
      const deletedEvent = event as { type: 'message_deleted'; message_id: string; group_id: string; delete_type?: string };
      const chatId = deletedEvent.group_id;
      const state = store.getState().chat;
      const reduxMessages = getChatMessages(chatId);
      const message = reduxMessages.find((m: any) => m.id === deletedEvent.message_id);
      if (!message) return;

      const chat = getChat(chatId);
      const isLastMessage = chat?.lastMessageId === deletedEvent.message_id;
      const isDeletedByCurrentUser = message.senderId === currentUserId;

      if (deletedEvent.delete_type === 'soft_delete' || deletedEvent.delete_type === undefined) {
        dispatch(updateMessage({ chatId, id: deletedEvent.message_id, isDeleted: true, content: '', mediaItems: [], mediaUrl: undefined, fileUrl: undefined }));
        if (isLastMessage) {
          const deletedMessageText = isDeletedByCurrentUser ? 'You deleted this message.' : 'This message was deleted.';
          dispatch(updateChat({ id: chatId, lastMessage: deletedMessageText, lastMessageId: deletedEvent.message_id, lastMessageTime: message.timestamp, lastMessageSenderId: message.senderId, lastSender: isDeletedByCurrentUser ? 'You' : message.senderName, lastMessageStatus: isDeletedByCurrentUser ? message.status : undefined }));
        }
      } else {
        dispatch(removeMessage({ chatId, messageId: deletedEvent.message_id }));
        if (isLastMessage) {
          const remainingMessages = reduxMessages.filter((m: any) => m.id !== deletedEvent.message_id);
          if (remainingMessages.length > 0) {
            const newLastMessage = remainingMessages[remainingMessages.length - 1];
            let lastMessageText = newLastMessage.content || '';
            if (!lastMessageText) {
              if (newLastMessage.type === 'image') lastMessageText = 'Photo';
              else if (newLastMessage.type === 'video') lastMessageText = 'Video';
              else if (newLastMessage.type === 'file') lastMessageText = 'File';
              else if (newLastMessage.type === 'audio') lastMessageText = 'Audio';
            }
            dispatch(updateChat({ id: chatId, lastMessage: lastMessageText, lastMessageId: newLastMessage.id, lastMessageTime: newLastMessage.timestamp, lastMessageSenderId: newLastMessage.senderId, lastSender: newLastMessage.senderId === currentUserId ? 'You' : newLastMessage.senderName, lastMessageStatus: newLastMessage.senderId === currentUserId ? newLastMessage.status : undefined }));
          } else {
            dispatch(updateChat({ id: chatId, lastMessage: '', lastMessageId: undefined, lastMessageTime: undefined, lastMessageSenderId: undefined, lastSender: undefined, lastMessageStatus: undefined }));
          }
        }
      }
    });

    const unsubPinned = chatWebSocket.on('message_pinned', (event) => {
      if (event.type !== 'message_pinned') return;
      const e = event as { type: 'message_pinned'; message_id: string; group_id: string; pin_type: 'for_me' | 'for_everyone'; user_id: string; pinned_at: string };
      if (e.pin_type === 'for_everyone') {
        dispatch(updateMessage({ chatId: e.group_id, id: e.message_id, isPinnedForEveryone: true, pinnedAt: e.pinned_at }));
      } else if (e.pin_type === 'for_me' && e.user_id === currentUserId) {
        dispatch(updateMessage({ chatId: e.group_id, id: e.message_id, isPinnedForMe: true, pinnedAt: e.pinned_at }));
      }
    });

    const unsubUnpinned = chatWebSocket.on('message_unpinned', (event) => {
      if (event.type !== 'message_unpinned') return;
      const e = event as { type: 'message_unpinned'; message_id: string; group_id: string; pin_type: 'for_me' | 'for_everyone'; user_id: string };
      if (e.pin_type === 'for_everyone') {
        dispatch(updateMessage({ chatId: e.group_id, id: e.message_id, isPinnedForEveryone: false, pinnedAt: null }));
      } else if (e.pin_type === 'for_me' && e.user_id === currentUserId) {
        dispatch(updateMessage({ chatId: e.group_id, id: e.message_id, isPinnedForMe: false, pinnedAt: null }));
      }
    });

    const unsubReactionAdded = chatWebSocket.on('reaction_added', (event) => {
      if (event.type !== 'reaction_added') return;
      const reactionEvent = event as { type: 'reaction_added'; message_id: string; user_id: string; username?: string; userImage?: string; reaction_value: string };
      const state = store.getState().chat;
      for (const chatId of Object.keys(state.messages)) {
        const message = state.messages[chatId]?.[reactionEvent.message_id];
        if (!message) continue;
        let filteredReactions = (message.reactions || []).map((r: any) => ({ ...r, users: (r.users || []).map((u: any) => (typeof u === 'string' ? { user_id: u, username: 'User' } : { ...u })) }));
        filteredReactions = filteredReactions.map((r: any) => ({ ...r, users: r.users.filter((u: any) => u.user_id !== reactionEvent.user_id), count: 0 })).map((r: any) => ({ ...r, count: r.users.length }));
        filteredReactions = filteredReactions.filter((r: any) => r.count > 0);
        const existingGroupIndex = filteredReactions.findIndex((r: any) => r.reaction_value === reactionEvent.reaction_value);
        if (existingGroupIndex !== -1) {
          filteredReactions[existingGroupIndex] = { ...filteredReactions[existingGroupIndex], users: [...filteredReactions[existingGroupIndex].users, { user_id: reactionEvent.user_id, username: reactionEvent.username || 'User', avatar: reactionEvent.userImage }], count: filteredReactions[existingGroupIndex].users.length + 1 };
        } else {
          filteredReactions = [...filteredReactions, { reaction_value: reactionEvent.reaction_value, count: 1, users: [{ user_id: reactionEvent.user_id, username: reactionEvent.username || 'User', avatar: reactionEvent.userImage }] }];
        }
        dispatch(updateMessage({ chatId, id: reactionEvent.message_id, reactions: filteredReactions }));
        break;
      }
    });

    const unsubReactionRemoved = chatWebSocket.on('reaction_removed', (event) => {
      if (event.type !== 'reaction_removed') return;
      const reactionEvent = event as { type: 'reaction_removed'; message_id: string; user_id: string; reaction_value: string };
      const state = store.getState().chat;
      for (const chatId of Object.keys(state.messages)) {
        const message = state.messages[chatId]?.[reactionEvent.message_id];
        if (!message) continue;
        let filteredReactions = (message.reactions || []).map((r: any) => ({ ...r, users: (r.users || []).map((u: any) => (typeof u === 'string' ? { user_id: u, username: 'User' } : { ...u })) }));
        filteredReactions = filteredReactions.map((r: any) => {
          if (r.reaction_value === reactionEvent.reaction_value) {
            const newUsers = r.users.filter((u: any) => u.user_id !== reactionEvent.user_id);
            return { ...r, users: newUsers, count: newUsers.length };
          }
          return r;
        });
        filteredReactions = filteredReactions.filter((r: any) => r.count > 0);
        dispatch(updateMessage({ chatId, id: reactionEvent.message_id, reactions: filteredReactions }));
        break;
      }
    });

    return () => {
      unsubDelivered();
      unsubDeliveredAck();
      unsubRead();
      unsubEdited();
      unsubDeleted();
      unsubPinned();
      unsubUnpinned();
      unsubReactionAdded();
      unsubReactionRemoved();
    };
  }, [dispatch, currentUserId]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const hasNetwork = state.isConnected === true && state.isInternetReachable !== false;
      if (hasNetwork && isSynced && user && !chatWebSocket.isConnected()) {
        console.log('🔄 Network restored, reconnecting WebSocket...');
        chatWebSocket.connect()
          .then(() => {
            dispatch(setWebSocketConnected(true));
            console.log('✅ WebSocket reconnected after network restore');
          })
          .catch(err => {
            console.error('❌ WebSocket reconnect after network restore failed:', err);
            dispatch(setWebSocketConnected(false));
          });
      }
    });
    return () => unsubscribe();
  }, [dispatch, isSynced, user]);

  // Auto-sync when user is available (only once)
  useEffect(() => {
    if (user && !isSynced && !isSyncing) {
      sync();
    }
    // Only depend on user and isSynced to prevent re-runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isSynced]);

  return {
    sync,
    isSyncing,
    isSynced,
    syncError,
    resetSync
  };
}

