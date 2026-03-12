import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearState } from './clearSlice';
import { MessageType } from 'services/chat/websocket';

// Types
export interface Chat {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  lastMessage?: string;
  lastMessageId?: string; // ID of the last message (for tracking read status)
  lastMessageTime?: number;
  lastMessageStatus?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ'; // Status of the last message (only for messages sent by current user)
  lastMessageSenderId?: string; // ID of the sender of the last message
  lastSender?: string; 
  messageType?: MessageType;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isGroup: boolean;
  members?: string[];
  createdBy?: string; // ID of the user who created the group
  ownerId?: string; // ID of the group owner
  adminIds?: string[]; // Array of admin user IDs
  createdAt?: number; // Group creation timestamp
  updatedAt?: number; // Group update timestamp
  otherUserId?: string; // For   chats: the other user's ID (used for navigation)
  otherUserUsername?: string; // For DIRECT chats: the other user's username
  otherUserAvatar?: string; // For DIRECT chats: the other user's avatar
  // Presence info for DIRECT chats
  otherUserPresenceStatus?: 'online' | 'offline' | 'away' | 'busy';
  otherUserLastSeen?: string;
  chat_history_visible?: boolean;
  isPublic?: boolean;
  restrictSavingContent?: boolean;
  requiresApproval?: boolean;
  slug?: string;
  /** Paid/priority chat (shows in Priority tab, uses PaidMessages screen). */
  isPriority?: boolean;
}

// Group member with optional presence (stored when loading group on Messages screen)
export interface GroupMemberWithPresence {
  user_id: string;
  username: string;
  name?: string;
  userImage?: string;
  is_admin: boolean;
  is_creator: boolean;
  joined_at: string;
  status?: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: string;
}

export interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'file';
  width?: number;
  height?: number;
  duration?: number; // For videos, in seconds
  thumbnailUrl?: string; // For videos
}

/** Attachment from message API (attachments array) */
export interface MessageAttachment {
  id: string;
  type: string; // e.g. IMAGE, VIDEO, FILE
  url: string;
  /** Short-lived URL for display (private storage). Prefer over url for rendering. */
  viewable_url?: string | null;
  /** Seconds until viewable_url expires (from API). */
  viewable_url_expires_in?: number | null;
  mime_type?: string;
  size_bytes?: string | number;
  width?: number | null;
  height?: number | null;
  duration_seconds?: number | null;
  metadata?: Record<string, any>; // e.g. { file_name: "..." }
}

// Reaction user info from API
export interface ReactionUser {
  user_id: string;
  username: string;
  avatar?: string;
}

// Grouped reaction for display
export interface GroupedReaction {
  reaction_value: string;
  count: number;
  users: ReactionUser[];
}

// Read receipt from API
export interface ReadReceipt {
  user_id: string;
  username: string;
  userImage?: string;
  read_at: string;
  name?: string;
}

export interface Message {
  replyRequested?: boolean; 
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'file' | 'link' | 'forwarded' | 'audio' | 'transaction';
  timestamp: number;
  isRead: boolean;
  isSent: boolean;
  isEdited: boolean;
  isDeleted?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ'; // Message delivery status
  uploadProgress?: number; // 0-1 for pending media uploads
  linkPreview?: {
    url: string;
    title: string;
    description?: string;
    siteName?: string;
    imageUrl?: string;
  };
  mediaUrl?: string;
  mediaIds?: string[]; // Media IDs from API
  mediaItems?: MediaItem[]; // For multiple media (images/videos)
  attachments?: MessageAttachment[]; // Raw attachments from API
  encrypted_content?: string | null;
  encryption_metadata?: Record<string, any> | null;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  forwardedFrom?: {
    chatId: string;
    chatName: string;
  };
  replyTo?: string; // Message ID this message is replying to
  reactions?: GroupedReaction[];
  isPinnedForMe?: boolean;
  isPinnedForEveryone?: boolean;
  pinnedAt?: string | null;
  readReceipts?: ReadReceipt[];
  /** Mentioned users from API/WebSocket (used for highlighting @name in content). */
  mentions?: Array<{
    user_id: string;
    name?: string | null;
    username?: string | null;
    avatar?: string | null;
  }>;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface TypingStatus {
  chatId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  isTyping: boolean;
}

/** Recently sent file per chat (group or direct) – shown in MediaPicker Files tab */
export interface RecentFileItem {
  id: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  sentAt: number;
  /** Category for display (e.g. show image thumbnail when type is image) */
  type?: 'image' | 'video' | 'file';
  /** MIME type (e.g. image/jpeg, application/pdf) for re-send and display */
  mimeType?: string;
  /** Media ID for re-send without re-download (avoids 403) */
  mediaId?: string;
}

// Used for the New Message (contact picker) screen.
// Kept in Redux so the list persists across navigations until app is killed.
export interface NewMessageUser {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline';
  lastSeen?: string;
  username?: string;
}

// Removed users (by admins) per group - for Removed Users screen
export interface RemovedUser {
  id: string;
  name: string;
  avatar?: string;
  removedBy: string;
  removedAt: string;
}

// Invite link from GET /api/groups/:groupId/invite-links
export interface InviteLinkItem {
  id: string;
  invite_code: string;
  invite_url: string;
  is_active: boolean;
  expires_at: string | null;
  max_uses: number;
  current_uses: number;
  is_default: boolean;
  created_at: string;
  revoked_at: string | null;
}

interface ChatState {
  // Chats list
  chats: Record<string, Chat>;
  chatsList: string[]; // Ordered list of chat IDs
  
  // Messages by chat
  messages: Record<string, Record<string, Message>>; // { chatId: { messageId: Message } }
  messagesOrder: Record<string, string[]>; // { chatId: [messageId1, messageId2, ...] }
  
  // Typing status
  typingStatus: Record<string, TypingStatus>; // { chatId: TypingStatus }
  
  // Selected chat
  selectedChatId: string | null;
  
  // Loading states
  isLoadingChats: boolean;
  isLoadingMessages: boolean;
  isSendingMessage: boolean;
  
  // WebSocket connection
  isWebSocketConnected: boolean;
  
  // Search
  searchQuery: string;
  searchResults: {
    messages: Message[];
    links: Message[];
    files: Message[];
    media: Message[];
  };

  // New Message users cache
  newMessageUsers: {
    users: NewMessageUser[];
    loaded: boolean;
    lastFetchedAt: number | null;
  };

  // Removed users by group ID (for Removed Users screen) - GET once when screen opens
  removedUsersByGroup: Record<string, RemovedUser[]>;
  removedUsersLoadedByGroup: Record<string, boolean>;

  // Invite links by group ID (for Invite Links screen)
  inviteLinksByGroup: Record<string, InviteLinkItem[]>;

  // Permissions and slow mode by group ID
  permissionsByGroup: Record<string, {
    permissions?: {
      send_messages?: boolean;
      send_voice?: boolean;
      send_video_messages?: boolean;
      send_photos?: boolean;
      send_videos?: boolean;
      send_stickers?: boolean;
      send_files?: boolean;
      send_links?: boolean;
      send_polls?: boolean;
      add_members?: boolean;
      pin_messages?: boolean;
      change_group_info?: boolean;
      delete_messages?: boolean;
      invite_via_link?: boolean;
      remain_anonymous?: boolean;
      manage_voice_chats?: boolean;
    };
    slow_mode?: {
      enabled: boolean;
      seconds: number;
    };
    reactions?: {
      enabled: boolean;
      mode: 'ALL' | 'SOME' | 'NONE';
      allowed_reactions?: string[];
    };
    hide_members?: boolean;
  }>;

  autoDeleteByGroup: Record<string, {
    duration?: string;
    auto_delete_after?: number;
  }>;

  groupMembersByGroup: Record<string, GroupMemberWithPresence[]>;

  /** Recently sent files per chat (chatId -> list, most recent first). Kept updated when any file is shared. */
  recentlySentFilesByChat: Record<string, RecentFileItem[]>;

  /** Message IDs currently being auto-downloaded (receiver). */
  downloadingMessageIds: string[];
  /** Download progress 0-100 per message ID (receiver auto-download). */
  downloadingMessageProgress: Record<string, number>;
}

const initialState: ChatState = {
  chats: {},
  chatsList: [],
  messages: {},
  messagesOrder: {},
  typingStatus: {},
  selectedChatId: null,
  isLoadingChats: false,
  isLoadingMessages: false,
  isSendingMessage: false,
  isWebSocketConnected: false,
  searchQuery: '',
  searchResults: {
    messages: [],
    links: [],
    files: [],
    media: []
  },
  newMessageUsers: {
    users: [],
    loaded: false,
    lastFetchedAt: null
  },
  removedUsersByGroup: {},
  removedUsersLoadedByGroup: {},
  inviteLinksByGroup: {},
  permissionsByGroup: {},
  autoDeleteByGroup: {},
  groupMembersByGroup: {},
  recentlySentFilesByChat: {},
  downloadingMessageIds: [],
  downloadingMessageProgress: {},
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Chats
    setChats(state, action: PayloadAction<Chat[]>) {
      const chatsMap: Record<string, Chat> = {};
      action.payload.forEach(chat => {
        chatsMap[chat.id] = chat;
      });
    
      const sortedChats = [...action.payload].sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
    
        const timeA = a.lastMessageTime ?? a.updatedAt ?? 0;
        const timeB = b.lastMessageTime ?? b.updatedAt ?? 0;
        return timeB - timeA;
      });
    
      state.chats = chatsMap;
      state.chatsList = sortedChats.map(chat => chat.id);
    },
    
    addChat(state, action: PayloadAction<Chat>) {
      const chat = action.payload;
      state.chats[chat.id] = chat;
      
      // Add to beginning of list if not already present
      if (!state.chatsList.includes(chat.id)) {
        state.chatsList.unshift(chat.id);
      }
    },
    
    updateChat(state, action: PayloadAction<Partial<Chat> & { id: string }>) {
      const { id, ...updates } = action.payload;
      if (state.chats[id]) {
        state.chats[id] = { ...state.chats[id], ...updates };
        
        // If lastMessageTime or updatedAt changed, re-sort the chat list
        if (updates.lastMessageTime !== undefined || updates.updatedAt !== undefined) {
          // Remove chat from current position
          state.chatsList = state.chatsList.filter(chatId => chatId !== id);
          
          // Re-insert at correct position based on lastMessageTime (most recent first)
          // Pinned chats stay at top
          const updatedChat = state.chats[id];
          const lastMessageTime = updatedChat.lastMessageTime || updatedChat.updatedAt || 0;
          const isPinned = updatedChat.isPinned || false;
          
          // Find the correct position to insert (maintain sorted order)
          let insertIndex = 0;
          for (let i = 0; i < state.chatsList.length; i++) {
            const otherChat = state.chats[state.chatsList[i]];
            if (!otherChat) continue;
            
            const otherIsPinned = otherChat.isPinned || false;
            const otherTime = otherChat.lastMessageTime || otherChat.updatedAt || 0;
            
            // Pinned chats first
            if (isPinned && !otherIsPinned) {
              insertIndex = i;
              break;
            }
            if (!isPinned && otherIsPinned) {
              insertIndex = i + 1;
              continue;
            }
            
            // Then sort by time (most recent first)
            if (lastMessageTime > otherTime) {
              insertIndex = i;
              break;
            }
            insertIndex = i + 1;
          }
          
          // Insert at the correct position
          state.chatsList.splice(insertIndex, 0, id);
        }
      }
    },
    
    removeChat(state, action: PayloadAction<string>) {
      const chatId = action.payload;
      delete state.chats[chatId];
      state.chatsList = state.chatsList.filter(id => id !== chatId);
      
      // Clean up messages and recent files for this chat
      delete state.messages[chatId];
      delete state.messagesOrder[chatId];
      delete state.typingStatus[chatId];
      delete state.recentlySentFilesByChat[chatId];
      
      if (state.selectedChatId === chatId) {
        state.selectedChatId = null;
      }
    },

    /** Add files to recently sent for a chat (e.g. after sending file message). Keeps list capped and most recent first. */
    addRecentFilesToChat(state, action: PayloadAction<{ chatId: string; files: Array<{ fileName: string; fileSize: number; fileUrl: string; type?: 'image' | 'video' | 'file'; mimeType?: string; mediaId?: string }> }>) {
      const { chatId, files } = action.payload;
      if (!files.length) return;
      const MAX_RECENT_FILES = 50;
      const sentAt = Date.now();
      const newItems: RecentFileItem[] = files.map((f, i) => ({
        id: `recent_${chatId}_${sentAt}_${i}`,
        fileName: f.fileName,
        fileSize: f.fileSize,
        fileUrl: f.fileUrl,
        sentAt,
        ...(f.type != null && { type: f.type }),
        ...(f.mimeType != null && f.mimeType !== '' && { mimeType: f.mimeType }),
        ...(f.mediaId != null && f.mediaId !== '' && { mediaId: f.mediaId }),
      }));
      const existing = state.recentlySentFilesByChat[chatId] ?? [];
      const combined = [...newItems, ...existing];
      state.recentlySentFilesByChat[chatId] = combined.slice(0, MAX_RECENT_FILES);
    },

    /** Restore recently sent files from persisted storage (e.g. after app reload). */
    setRecentlySentFilesFromStorage(state, action: PayloadAction<Record<string, RecentFileItem[]>>) {
      const data = action.payload;
      if (data && typeof data === 'object') {
        state.recentlySentFilesByChat = { ...state.recentlySentFilesByChat, ...data };
      }
    },
    
    // Messages
    setMessages(state, action: PayloadAction<{ chatId: string; messages: Message[] }>) {
      const { chatId, messages } = action.payload;
      const messagesMap: Record<string, Message> = {};
      const messagesOrder: string[] = [];
      
      messages.forEach(message => {
        messagesMap[message.id] = message;
        messagesOrder.push(message.id);
      });
      
      state.messages[chatId] = messagesMap;
      state.messagesOrder[chatId] = messagesOrder;
    },

    /** Merge API-loaded messages with existing Redux messages (e.g. from socket). Preserves socket-only messages. */
    mergeMessages(state, action: PayloadAction<{ chatId: string; messages: Message[] }>) {
      const { chatId, messages: incoming } = action.payload;
      const existingMap = state.messages[chatId] || {};
      const existingOrder = state.messagesOrder[chatId] || [];
      const mergedMap: Record<string, Message> = { ...existingMap };
      incoming.forEach(m => {
        mergedMap[m.id] = m;
      });
      const allIds = [...new Set([...existingOrder, ...incoming.map(m => m.id)])];
      const sortedIds = allIds
        .filter(id => mergedMap[id]?.timestamp != null)
        .sort((a, b) => (mergedMap[a].timestamp ?? 0) - (mergedMap[b].timestamp ?? 0));
      const MAX_MESSAGES = 200;
      const cappedIds = sortedIds.slice(-MAX_MESSAGES);
      const cappedMap: Record<string, Message> = {};
      cappedIds.forEach(id => {
        if (mergedMap[id]) cappedMap[id] = mergedMap[id];
      });
      state.messages[chatId] = cappedMap;
      state.messagesOrder[chatId] = cappedIds;
    },
    
    addMessage(state, action: PayloadAction<Message>) {
      const message = action.payload;
      const { chatId, id } = message;
      
      if (!chatId || !id) {
        return;
      }
      
      if (!state.messages[chatId]) {
        state.messages[chatId] = {};
        state.messagesOrder[chatId] = [];
      }
      
      state.messages[chatId][id] = message;
      
      // Add to end of messages order if not already present
      if (!state.messagesOrder[chatId].includes(id)) {
        state.messagesOrder[chatId].push(id);
      }
      
      // Update chat's last message
      if (state.chats[chatId]) {
        const rawType = (message as any).messageType ?? (message as any).type;
        const normalizedType = (typeof rawType === 'string' ? rawType.toUpperCase() : rawType) as MessageType;
        const isMedia = normalizedType === 'IMAGE' || normalizedType === 'VIDEO' || normalizedType === 'FILE' || normalizedType === 'AUDIO';
        const lastMessageDisplay =
          message.content && String(message.content).trim()
            ? message.content
            : isMedia
              ? (normalizedType === 'IMAGE' ? 'Photo' : normalizedType === 'VIDEO' ? 'Video' : normalizedType === 'AUDIO' ? 'Voice message' : 'Attachment')
              : message.content;
        state.chats[chatId].lastMessage = lastMessageDisplay;
        state.chats[chatId].lastMessageId = message.id;
        state.chats[chatId].lastMessageTime = message.timestamp;
        state.chats[chatId].updatedAt = message.timestamp;
        state.chats[chatId].lastMessageSenderId = message.senderId;
        state.chats[chatId].messageType = normalizedType;
        
        // Update status only if message is sent by current user
        // Note: We'll determine if it's from current user in the component
        // For now, we'll set it based on isSent flag if available
        // The actual status will be updated via socket events
        
        // Re-sort chat list by moving updated chat to correct position
        // Remove chat from current position
        state.chatsList = state.chatsList.filter(cId => cId !== chatId);
        
        // Find correct position based on lastMessageTime (most recent first)
        // Pinned chats stay at top
        const updatedChat = state.chats[chatId];
        const lastMessageTime = updatedChat.lastMessageTime || updatedChat.updatedAt || 0;
        const isPinned = updatedChat.isPinned || false;
        let insertIndex = 0;
        for (let i = 0; i < state.chatsList.length; i++) {
          const otherChat = state.chats[state.chatsList[i]];
          const otherIsPinned = otherChat?.isPinned || false;
          const otherTime = otherChat?.lastMessageTime || otherChat?.updatedAt || 0;
          
          // Pinned chats first
          if (isPinned && !otherIsPinned) {
            insertIndex = i;
            break;
          }
          if (!isPinned && otherIsPinned) {
            insertIndex = i + 1;
            continue;
          }
          
          // Then sort by time
          if (lastMessageTime > otherTime) {
            insertIndex = i;
            break;
          }
          insertIndex = i + 1;
        }
        
        // Insert at the correct position
        state.chatsList.splice(insertIndex, 0, chatId);
      }
    },
    
    updateMessage(state, action: PayloadAction<Partial<Message> & { id: string; chatId: string }>) {
      const { id, chatId, ...updates } = action.payload;
      if (state.messages[chatId]?.[id]) {
        state.messages[chatId][id] = { ...state.messages[chatId][id], ...updates };
      }
    },
    
    removeMessage(state, action: PayloadAction<{ chatId: string; messageId: string }>) {
      const { chatId, messageId } = action.payload;
      if (state.messages[chatId]?.[messageId]) {
        delete state.messages[chatId][messageId];
        state.messagesOrder[chatId] = state.messagesOrder[chatId].filter(id => id !== messageId);
      }
    },

    setMessageDownloading(state, action: PayloadAction<{ messageId: string; downloading: boolean }>) {
      const { messageId, downloading } = action.payload;
      const idx = state.downloadingMessageIds.indexOf(messageId);
      if (downloading && idx === -1) {
        state.downloadingMessageIds.push(messageId);
      } else if (!downloading && idx !== -1) {
        state.downloadingMessageIds.splice(idx, 1);
        delete state.downloadingMessageProgress[messageId];
      }
    },

    setMessageDownloadProgress(state, action: PayloadAction<{ messageId: string; progress: number }>) {
      const { messageId, progress } = action.payload;
      const current = state.downloadingMessageProgress[messageId] ?? 0;
      const next = Math.min(100, Math.max(0, Math.round(progress)));
      state.downloadingMessageProgress[messageId] = Math.max(current, next);
    },

    /**
     * Clear all messages for a chat (for current user only, e.g. after clear-messages API).
     * Removes messages from Redux and clears the chat's last message so the chat list shows no preview.
     */
    clearMessagesForChat(state, action: PayloadAction<string>) {
      const chatId = action.payload;
      delete state.messages[chatId];
      delete state.messagesOrder[chatId];
      if (state.chats[chatId]) {
        state.chats[chatId].lastMessage = undefined;
        state.chats[chatId].lastMessageId = undefined;
        state.chats[chatId].lastMessageTime = undefined;
        state.chats[chatId].lastMessageSenderId = undefined;
        state.chats[chatId].lastSender = undefined;
        state.chats[chatId].lastMessageStatus = undefined;
        state.chats[chatId].updatedAt = undefined;
      }
    },
    
    markMessagesAsRead(state, action: PayloadAction<{ chatId: string; messageIds?: string[] }>) {
      const { chatId, messageIds } = action.payload;
      
      if (messageIds && messageIds.length > 0) {
        // Mark specific messages as read (can be sent or received messages)
        // This is used when:
        // 1. WebSocket event indicates recipient read a sent message
        // 2. Specific messages are marked as read
        messageIds.forEach(messageId => {
          if (state.messages[chatId]?.[messageId]) {
            state.messages[chatId][messageId].isRead = true;
            if (state.messages[chatId][messageId].isSent) {
              state.messages[chatId][messageId].status = 'READ';
            }
          }
        });
      } else {
        // Mark all RECEIVED messages in chat as read (not messages sent by current user)
        // Messages sent by current user should only be marked as read when recipient reads them
        // This is used when user opens the chat - we only mark received messages as read
        if (state.messages[chatId]) {
          Object.values(state.messages[chatId]).forEach(message => {
            // Only mark received messages as read, not sent messages
            if (!message.isSent) {
              message.isRead = true;
            }
          });
        }
      }
      
      // Update unread count
      if (state.chats[chatId]) {
        state.chats[chatId].unreadCount = 0;
      }
    },
    
    // Typing status
    setTypingStatus(state, action: PayloadAction<TypingStatus>) {
      const { chatId } = action.payload;
      state.typingStatus[chatId] = action.payload;
    },
    
    clearTypingStatus(state, action: PayloadAction<string>) {
      const chatId = action.payload;
      delete state.typingStatus[chatId];
    },
    
    // Selected chat
    setSelectedChat(state, action: PayloadAction<string | null>) {
      state.selectedChatId = action.payload;
    },
    
    // Loading states
    setLoadingChats(state, action: PayloadAction<boolean>) {
      state.isLoadingChats = action.payload;
    },
    
    setLoadingMessages(state, action: PayloadAction<boolean>) {
      state.isLoadingMessages = action.payload;
    },
    
    setSendingMessage(state, action: PayloadAction<boolean>) {
      state.isSendingMessage = action.payload;
    },
    
    // WebSocket
    setWebSocketConnected(state, action: PayloadAction<boolean>) {
      state.isWebSocketConnected = action.payload;
    },
    
    // Search
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    
    setSearchResults(state, action: PayloadAction<ChatState['searchResults']>) {
      state.searchResults = action.payload;
    },
    
    clearSearch(state) {
      state.searchQuery = '';
      state.searchResults = {
        messages: [],
        links: [],
        files: [],
        media: []
      };
    },

    setNewMessageUsers(state, action: PayloadAction<{ users: NewMessageUser[]; fetchedAt?: number }>) {
      state.newMessageUsers.users = action.payload.users;
      state.newMessageUsers.loaded = true;
      state.newMessageUsers.lastFetchedAt = action.payload.fetchedAt ?? Date.now();
    },
    clearNewMessageUsers(state) {
      state.newMessageUsers = { users: [], loaded: false, lastFetchedAt: null };
    },

    setRemovedUsersForGroup(state, action: PayloadAction<{ groupId: string; users: RemovedUser[] }>) {
      const { groupId, users } = action.payload;
      state.removedUsersByGroup[groupId] = users;
      state.removedUsersLoadedByGroup[groupId] = true;
    },
    addRemovedUsersToGroup(state, action: PayloadAction<{ groupId: string; users: RemovedUser[] }>) {
      const { groupId, users } = action.payload;
      if (!state.removedUsersByGroup[groupId]) {
        state.removedUsersByGroup[groupId] = [];
      }
      const existingIds = new Set(state.removedUsersByGroup[groupId].map(u => u.id));
      users.forEach(u => {
        if (!existingIds.has(u.id)) {
          state.removedUsersByGroup[groupId].push(u);
          existingIds.add(u.id);
        }
      });
    },
    setRemovedUsersLoadedForGroup(state, action: PayloadAction<{ groupId: string; loaded: boolean }>) {
      const { groupId, loaded } = action.payload;
      state.removedUsersLoadedByGroup[groupId] = loaded;
    },

    // Invite links (by groupId)
    setInviteLinks(state, action: PayloadAction<{ groupId: string; links: InviteLinkItem[] }>) {
      const { groupId, links } = action.payload;
      state.inviteLinksByGroup[groupId] = links;
    },
    addInviteLink(state, action: PayloadAction<{ groupId: string; link: InviteLinkItem }>) {
      const { groupId, link } = action.payload;
      if (!state.inviteLinksByGroup[groupId]) {
        state.inviteLinksByGroup[groupId] = [];
      }
      const exists = state.inviteLinksByGroup[groupId].some(l => l.id === link.id);
      if (!exists) {
        state.inviteLinksByGroup[groupId].unshift(link);
      }
    },

    // Permissions (by groupId)
    setGroupPermissions(state, action: PayloadAction<{ groupId: string; permissions?: any; slow_mode?: { enabled: boolean; seconds: number }; reactions?: { enabled: boolean; mode: 'ALL' | 'SOME' | 'NONE'; allowed_reactions?: string[] }; hide_members?: boolean }>) {
      const { groupId, permissions, slow_mode, reactions, hide_members } = action.payload;
      state.permissionsByGroup[groupId] = { permissions, slow_mode, reactions, hide_members };
    },
    updateGroupPermissions(state, action: PayloadAction<{ groupId: string; permissions?: any; slow_mode?: { enabled: boolean; seconds: number }; reactions?: { enabled: boolean; mode: 'ALL' | 'SOME' | 'NONE'; allowed_reactions?: string[] }; hide_members?: boolean; replacePermissions?: boolean }>) {
      const { groupId, permissions, slow_mode, reactions, hide_members, replacePermissions } = action.payload;
      if (!state.permissionsByGroup[groupId]) {
        state.permissionsByGroup[groupId] = {};
      }
      if (permissions !== undefined) {
        if (replacePermissions) {
          state.permissionsByGroup[groupId].permissions = permissions;
        } else {
          state.permissionsByGroup[groupId].permissions = { ...state.permissionsByGroup[groupId].permissions, ...permissions };
        }
      }
      if (slow_mode !== undefined) {
        state.permissionsByGroup[groupId].slow_mode = slow_mode;
      }
      if (reactions !== undefined) {
        const current = state.permissionsByGroup[groupId].reactions;
        state.permissionsByGroup[groupId].reactions = {
          ...current,
          ...reactions,
        };
      }
      if (hide_members !== undefined) {
        state.permissionsByGroup[groupId].hide_members = hide_members;
      }
    },

    // Auto-delete settings by chat/group ID
    setAutoDeleteSettings(state, action: PayloadAction<{ groupId: string; duration?: string; auto_delete_after?: number }>) {
      const { groupId, duration, auto_delete_after } = action.payload;
      state.autoDeleteByGroup[groupId] = { duration, auto_delete_after };
    },
    updateAutoDeleteSettings(state, action: PayloadAction<{ groupId: string; duration?: string; auto_delete_after?: number }>) {
      const { groupId, duration, auto_delete_after } = action.payload;
      if (!state.autoDeleteByGroup[groupId]) {
        state.autoDeleteByGroup[groupId] = {};
      }
      if (duration !== undefined) state.autoDeleteByGroup[groupId].duration = duration;
      if (auto_delete_after !== undefined) state.autoDeleteByGroup[groupId].auto_delete_after = auto_delete_after;
    },
    setGroupMembersForGroup(state, action: PayloadAction<{ groupId: string; members: GroupMemberWithPresence[] }>) {
      const { groupId, members } = action.payload;
      state.groupMembersByGroup[groupId] = members;
    },

    updateGroupAdminStatus(state, action: PayloadAction<{ groupId: string; userId: string; isAdmin: boolean }>) {
      const { groupId, userId, isAdmin } = action.payload;
      const chat = state.chats[groupId];
      if (chat) {
        const current = chat.adminIds ?? [];
        if (isAdmin) {
          if (!current.includes(userId)) {
            state.chats[groupId].adminIds = [...current, userId];
          }
        } else {
          state.chats[groupId].adminIds = current.filter(id => id !== userId);
        }
      }
      const members = state.groupMembersByGroup[groupId];
      if (members?.length) {
        const idx = members.findIndex(m => String(m.user_id) === String(userId));
        if (idx >= 0) {
          state.groupMembersByGroup[groupId] = members.map((m, i) =>
            i === idx ? { ...m, is_admin: isAdmin } : m
          );
        }
      }
    },

    removeMemberFromGroup(state, action: PayloadAction<{ groupId: string; userId: string }>) {
      const { groupId, userId } = action.payload;
      const members = state.groupMembersByGroup[groupId];
      if (members?.length) {
        state.groupMembersByGroup[groupId] = members.filter(m => String(m.user_id) !== String(userId));
      }
      const chat = state.chats[groupId];
      if (chat?.members?.length) {
        state.chats[groupId].members = chat.members.filter(id => String(id) !== String(userId));
      }
    },

    addMemberToGroup(state, action: PayloadAction<{ groupId: string; userId: string }>) {
      const { groupId, userId } = action.payload;
      const chat = state.chats[groupId];
      if (chat) {
        const members = chat.members ?? [];
        if (!members.some(id => String(id) === String(userId))) {
          state.chats[groupId].members = [...members, userId];
        }
      }
    },

    /** Append full member details to groupMembersByGroup (e.g. after admin adds members in Add Users so group profile updates without refetch). */
    addGroupMembersWithDetails(
      state,
      action: PayloadAction<{
        groupId: string;
        members: Array<{ user_id: string; username: string; userImage?: string }>;
      }>
    ) {
      const { groupId, members: newMembers } = action.payload;
      const existing = state.groupMembersByGroup[groupId] ?? [];
      const existingIds = new Set(existing.map((m) => String(m.user_id)));
      const toAdd: GroupMemberWithPresence[] = newMembers
        .filter((m) => !existingIds.has(String(m.user_id)))
        .map((m) => ({
          user_id: m.user_id,
          username: m.username,
          userImage: m.userImage,
          is_admin: false,
          is_creator: false,
          joined_at: new Date().toISOString(),
        }));
      if (toAdd.length > 0) {
        state.groupMembersByGroup[groupId] = [...existing, ...toAdd];
      }
    },
  },
  extraReducers: builder => {
    builder.addCase(clearState, () => initialState);
  }
});

export const {
  setChats,
  addChat,
  updateChat,
  removeChat,
  addRecentFilesToChat,
  setRecentlySentFilesFromStorage,
  setMessages,
  mergeMessages,
  addMessage,
  updateMessage,
  removeMessage,
  setMessageDownloading,
  setMessageDownloadProgress,
  clearMessagesForChat,
  markMessagesAsRead,
  setTypingStatus,
  clearTypingStatus,
  setSelectedChat,
  setLoadingChats,
  setLoadingMessages,
  setSendingMessage,
  setWebSocketConnected,
  setSearchQuery,
  setSearchResults,
  clearSearch,
  setNewMessageUsers,
  clearNewMessageUsers,
  setRemovedUsersForGroup,
  addRemovedUsersToGroup,
  setRemovedUsersLoadedForGroup,
  setInviteLinks,
  addInviteLink,
  setGroupPermissions,
  updateGroupPermissions,
  setAutoDeleteSettings,
  updateAutoDeleteSettings,
  setGroupMembersForGroup,
  updateGroupAdminStatus,
  removeMemberFromGroup,
  addMemberToGroup,
  addGroupMembersWithDetails,
} = chatSlice.actions;

export default chatSlice.reducer;

