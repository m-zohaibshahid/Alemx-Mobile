import {
  getChats,
  getMessages,
  sendMessage as sendMessageAPI,
  createGroup,
} from './chats';
import { getGroups } from './groups';
import { chatWebSocket, type MessageType } from './websocket';
import {
  addMessage as addMessageAction,
  setChats as setChatsAction,
  mergeMessages as mergeMessagesAction,
  addChat as addChatAction,
  markMessagesAsRead as markMessagesAsReadAction,
  updateChat as updateChatAction,
  type Chat,
  type Message,
  type MessageAttachment,
  type MediaItem,
} from 'store/redux/chatSlice';
import {
  markAllMessagesAsRead as markAllMessagesAsReadAPI,
  markMessageAsRead as markMessageAsReadAPI
} from './read-receipts';
import type { AppDispatch } from 'store/redux/reelDataSlice';
import { parseUTCTimestamp } from 'lib/utils/date';

/**
 * Derive consistent type from attachment type + mime_type so type and mime_type align (e.g. FILE + mime_type "image" -> IMAGE).
 */
function normalizedAttachmentType(apiAttachment: any): string {
  const type = (apiAttachment.type || 'FILE').toUpperCase();
  const mime = (apiAttachment.mime_type || '').toLowerCase();
  if (mime.startsWith('image/') || mime === 'image') return 'IMAGE';
  if (mime.startsWith('video/') || mime === 'video') return 'VIDEO';
  if (mime.startsWith('audio/') || mime === 'audio') return 'AUDIO';
  if (type === 'IMAGE' || type === 'VIDEO' || type === 'AUDIO') return type;
  return type === 'FILE' ? 'FILE' : type;
}

/**
 * Map API attachments to Redux MessageAttachment and derive mediaItems for display.
 * Normalizes type from mime_type when they differ (e.g. type FILE + mime_type "image" -> IMAGE for display).
 * Shared by SimpleChatFlow and GroupChatFlow.
 */
function mapMessageAttachments(apiAttachments: any[]): { attachments: MessageAttachment[]; mediaItems: MediaItem[] } {
  if (!apiAttachments || !Array.isArray(apiAttachments)) {
    return { attachments: [], mediaItems: [] };
  }
  const attachments: MessageAttachment[] = apiAttachments.map((a: any) => {
    const normalizedType = normalizedAttachmentType(a);
    return {
      id: a.id,
      type: normalizedType,
      url: a.url || '',
      // viewable_url: a.viewable_url ?? null,
      // viewable_url_expires_in: a.viewable_url_expires_in ?? null,
      mime_type: a.mime_type,
      size_bytes: a.size_bytes,
      width: a.width,
      height: a.height,
      duration_seconds: a.duration_seconds,
      metadata: a.metadata,
    };
  });
  const mediaItems: MediaItem[] = attachments
    .filter((a) => a.type === 'IMAGE' || a.type === 'image' || a.type === 'VIDEO' || a.type === 'video')
    .map((a) => {
      const isVideo = a.type === 'VIDEO' || a.type === 'video';
      const apiAttachment = apiAttachments.find((x: any) => x.id === a.id);
      const displayUrl = (apiAttachment?.url ?? a.url) || '';
      const thumbnailUrl = apiAttachment?.thumbnail_url ?? apiAttachment?.thumbnail ?? apiAttachment?.metadata?.thumbnail_uri ?? undefined;
      const blurhash = apiAttachment?.metadata?.blurhash ?? undefined;
      return {
        id: a.id,
        url: displayUrl,
        type: (isVideo ? 'video' : 'image') as 'image' | 'video',
        width: a.width ?? undefined,
        height: a.height ?? undefined,
        duration: a.duration_seconds ?? undefined,
        thumbnailUrl: isVideo ? thumbnailUrl : undefined,
        blurhash: blurhash && String(blurhash).trim() ? String(blurhash).trim() : undefined,
      };
    });
  return { attachments, mediaItems };
}

/**
 * Simple Chat Flow (One-on-One)
 */
export class SimpleChatFlow {
  private dispatch: AppDispatch;
  private currentUserId: string | null;

  constructor(dispatch: AppDispatch, currentUserId?: string | null) {
    this.dispatch = dispatch;
    this.currentUserId = currentUserId || null;
  }

  /**
   * Get or create a one-on-one chat
   * Note: The API might auto-create chats, or you might need to create them
   */
  async getOrCreateChat(otherUserId: string): Promise<Chat> {
    try {
      // First, try to get existing chats
      const response = await getChats();
      const chatsList = response.chats || [];

      // Find existing chat with this user
      const existingChat = chatsList.find((chat: any) =>
        chat.group_type === 'DIRECT' &&
        chat.members?.includes(otherUserId)
      );

      if (existingChat) {
        return this.convertApiChatToRedux(existingChat);
      }

      // If no existing chat, you might need to create one
      // This depends on your API - some auto-create on first message
      // For now, we'll assume the API handles this
      throw new Error('Chat not found. Send a message to create one.');
    } catch (error) {
      console.error('Error getting/creating chat:', error);
      throw error;
    }
  }

  /**
   * Load messages for a chat
   */
  async loadMessages(chatId: string, limit: number = 50, before?: string) {
    try {
      const response = await getMessages(chatId, { limit, before });
      if (!response.success) {
        throw new Error('Failed to load messages');
      }

      // Handle empty messages array - this is valid (no messages yet)
      const messages = response.messages || [];

      // Convert API messages to Redux format
      const reduxMessages = messages.map(msg => this.convertToReduxMessage(msg));

      // Merge with existing Redux messages so socket-only messages (e.g. just received) are not dropped
      this.dispatch(mergeMessagesAction({ chatId, messages: reduxMessages }));

      return reduxMessages;
    } catch (error) {
      console.error('Error loading messages:', error);
      throw error;
    }
  }

  /**
   * Send a message (via REST API)
   */
  async sendMessage(
    chatId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string,
    mentionedUserIds?: string[]
  ): Promise<Message> {
    try {
      const response = await sendMessageAPI(chatId, {
        content,
        message_type: messageType,
        media_ids: mediaIds,
        reply_to: replyTo,
        ...(mentionedUserIds != null && mentionedUserIds.length > 0 && { mentioned_user_ids: mentionedUserIds })
      });

      if (!response.success || !response.message) {
        throw new Error('Failed to send message');
      }

      const reduxMessage = this.convertToReduxMessage(response.message);
      this.dispatch(addMessageAction(reduxMessage));

      return reduxMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  /**
   * Send a message via WebSocket (alternative to REST)
   */
  async sendMessageViaWebSocket(
    chatId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string,
    mentionedUserIds?: string[]
  ): Promise<void> {
    console.log("trgiied to send message via websocket",{content, messageType, mediaIds, replyTo});
    await chatWebSocket.sendMessage(chatId, {
      content,
      messageType,
      mediaIds,
      replyTo,
      mentionedUserIds
    });
    console.log("message sent via websocket");
  }

  /**
   * Mark messages as read
   */
  async markAsRead(chatId: string, messageIds?: string[]) {
    try {
      // Don't update unread count here - wait for message_read WebSocket event
      // The unread_count will be updated to 0 when message_read event is received

      if (messageIds && messageIds.length > 0) {
        // Mark specific messages as read via API
        // Call API for each message
        const promises = messageIds.map(messageId =>
          markMessageAsReadAPI(chatId, messageId).catch(err => {
            console.warn(`Failed to mark message ${messageId} as read:`, err);
            return null;
          })
        );
        await Promise.all(promises);
      } else {
        // Mark all messages as read
        const response = await markAllMessagesAsReadAPI(chatId);
        if (!response.success) {
          throw new Error('Failed to mark all messages as read');
        }
      }

      // Update messages as read in Redux
      this.dispatch(markMessagesAsReadAction({ chatId, messageIds }));
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  /**
   * Convert API chat to Redux Chat format
   */
  private convertApiChatToRedux(apiChat: any): Chat {
    return {
      id: apiChat.group_id || apiChat.chat_id || apiChat.id,
      name: apiChat.display_name || apiChat.group_name || 'Unknown',
      avatar: apiChat.display_avatar || apiChat.group_avatar,
      isGroup: apiChat.group_type !== 'DIRECT',
      unreadCount: apiChat.unread_count || 0,
      isPinned: false,
      isMuted: false,
      createdAt: new Date(apiChat.created_at || Date.now()).getTime(),
      updatedAt: new Date(apiChat.updated_at || Date.now()).getTime(),
    };
  }

  /**
   * Convert API message format to Redux format
   */
  convertToReduxMessage(apiMessage: any): Message {
    // Map message type
    const messageType = this.mapMessageType(apiMessage.message_type || apiMessage.type);

    let mediaUrl: string | undefined;
    const mediaIds = apiMessage.media_ids && Array.isArray(apiMessage.media_ids) ? apiMessage.media_ids : [];
    const { attachments: mappedAttachments, mediaItems } = mapMessageAttachments(apiMessage.attachments || []);
    const firstAtt = apiMessage.attachments?.[0];
    if (mappedAttachments.length > 0) {
      const first = mappedAttachments[0];
      if (first.type === 'IMAGE' || first.type === 'image' || first.type === 'VIDEO' || first.type === 'video') {
        mediaUrl = first.url || (mediaIds.length > 0 ? `media/${mediaIds[0]}` : undefined);
      }
    }
    if (!mediaUrl && mediaIds.length > 0) {
      mediaUrl = `media/${mediaIds[0]}`;
    }

    const fileUrl = apiMessage.file_url ?? firstAtt?.url;
    const fileName =
      apiMessage.file_name ??
      firstAtt?.file_name ??
      (typeof firstAtt?.metadata === 'object' ? firstAtt.metadata?.file_name : undefined) ??
      (firstAtt?.url ? String(firstAtt.url).split('/').pop() : undefined);
    const rawFileSize = apiMessage.file_size ?? firstAtt?.size_bytes;
    const fileSize = rawFileSize != null ? (typeof rawFileSize === 'number' ? rawFileSize : Number(rawFileSize)) : undefined;
    
    // Determine if message is sent by current user by comparing sender_id or sender_user_id
    const isSent = this.currentUserId ?
      (apiMessage.sender_id === this.currentUserId || apiMessage.sender_user_id === this.currentUserId) :
      false;

    const hasReadReceipts = apiMessage.read_receipts && 
      Array.isArray(apiMessage.read_receipts) && 
      apiMessage.read_receipts.length > 0;
    
    let status: 'SENT' | 'DELIVERED' | 'READ' = apiMessage.status || 'SENT';
    if (isSent && hasReadReceipts) {
      status = 'READ';
    }
    
    const isRead = status === 'READ' || hasReadReceipts;

    // Handle forwarded message
    let forwardedFrom: { chatId: string; chatName: string } | undefined;
    if (apiMessage.forward_from) {
      forwardedFrom = {
        chatId: apiMessage.forward_from,
        chatName: 'Forwarded Chat' // Will be populated from chat data if available
      };
    }

    // Convert reactions from API format to grouped format
    // API returns individual reactions: [{ userId, username, userImage, reaction_value, created_at }]
    // We need to group them by reaction_value
    const reactions = this.groupReactions(apiMessage.reactions);

    // Map read receipts
    const readReceipts = apiMessage.read_receipts && Array.isArray(apiMessage.read_receipts)
      ? apiMessage.read_receipts.map((receipt: any) => ({
        user_id: receipt.user_id,
        username: receipt.username,
        name: receipt.name ?? undefined,
        userImage: receipt.userImage,
        read_at: receipt.read_at,
      }))
      : [];

    const mentions = apiMessage.mentions && Array.isArray(apiMessage.mentions)
      ? apiMessage.mentions.map((m: any) => ({
          user_id: m.user_id ?? m.userId ?? '',
          name: m.name ?? undefined,
          username: m.username ?? undefined,
          avatar: m.avatar ?? undefined,
        }))
      : undefined;

    const metadata: Record<string, any> | undefined = (() => {
      const base = (apiMessage.metadata && typeof apiMessage.metadata === 'object') ? { ...apiMessage.metadata } : {};
      if (apiMessage.transaction) {
        base.transaction = apiMessage.transaction;
      }
      return Object.keys(base).length ? base : undefined;
    })();

    const result: Message = {
      id: apiMessage.id,
      chatId: apiMessage.chat_group_id || apiMessage.chatId,
      senderId: apiMessage.sender_id || apiMessage.sender_user_id,
      senderName: apiMessage.sender_name || apiMessage.sender_username || 'Unknown',
      senderAvatar: apiMessage.sender_avatar,
      content: apiMessage.content || '',
      type: messageType,
      timestamp: (typeof apiMessage.timestamp === 'number' ? apiMessage.timestamp : undefined) || parseUTCTimestamp(apiMessage.created_at || apiMessage.timestamp),
      isRead: isRead,
      isSent: isSent,
      isEdited: apiMessage.is_edited || false,
      isDeleted: apiMessage.is_deleted || false,
      status: status,
      linkPreview: apiMessage.content_ref?.link_preview || apiMessage.link_preview,
      mediaUrl: mediaUrl || apiMessage.media_url,
      mediaIds: mediaIds,
      mediaItems: mediaItems.length > 0 ? mediaItems : undefined,
      attachments: mappedAttachments.length > 0 ? mappedAttachments : undefined,
      encrypted_content: apiMessage.encrypted_content ?? undefined,
      encryption_metadata: apiMessage.encryption_metadata ?? undefined,
      fileUrl: fileUrl || undefined,
      fileName: fileName || undefined,
      fileSize: fileSize && !Number.isNaN(fileSize) ? fileSize : undefined,
      forwardedFrom: forwardedFrom,
      replyTo: apiMessage.reply_to,
      reactions: reactions,
      isPinnedForMe: apiMessage.is_pinned_for_me || apiMessage.isPinnedForMe || false,
      isPinnedForEveryone: apiMessage.is_pinned_for_everyone || apiMessage.isPinnedForEveryone || false,
      pinnedAt: apiMessage.pinned_at || apiMessage.pinnedAt || null,
      readReceipts: readReceipts,
      mentions,
      metadata,
      createdAt: apiMessage.created_at,
      updatedAt: apiMessage.updated_at,
    };

    // Log pinned status for debugging
    if (result.isPinnedForMe || result.isPinnedForEveryone) {
      console.log('📌 Message converted with pinned status (Simple):', {
        messageId: result.id,
        isPinnedForMe: result.isPinnedForMe,
        isPinnedForEveryone: result.isPinnedForEveryone,
        pinnedAt: result.pinnedAt
      });
    }

    return result;
  }

  /**
   * Group reactions by reaction_value
   * API returns: [{ userId, username, userImage, reaction_value, created_at }]
   * We need: [{ reaction_value, count, users: [{ user_id, username, avatar }] }]
   */
  private groupReactions(reactions: any[]): Array<{ reaction_value: string; count: number; users: Array<{ user_id: string; username: string; avatar?: string }> }> {
    if (!reactions || !Array.isArray(reactions) || reactions.length === 0) {
      return [];
    }

    // Check if reactions are already grouped (have 'users' array)
    if (reactions[0]?.users && Array.isArray(reactions[0].users)) {
      // Already grouped format - support both snake_case and camelCase from API
      return reactions.map((reaction: any) => ({
        reaction_value: reaction.reaction_value ?? reaction.reactionValue ?? '',
        count: reaction.count ?? reaction.users?.length ?? 0,
        users: Array.isArray(reaction.users) ? reaction.users.map((user: any) => ({
          user_id: user.user_id ?? user.userId ?? '',
          username: user.username ?? 'Unknown',
          avatar: user.avatar ?? user.userImage,
        })) : [],
      }));
    }

    // Individual reactions format - need to group by reaction_value
    const groupedMap = new Map<string, Array<{ user_id: string; username: string; avatar?: string }>>();

    reactions.forEach((reaction: any) => {
      const reactionValue = reaction.reaction_value ?? reaction.reactionValue;
      if (!reactionValue) return;

      if (!groupedMap.has(reactionValue)) {
        groupedMap.set(reactionValue, []);
      }

      groupedMap.get(reactionValue)!.push({
        user_id: reaction.userId ?? reaction.user_id,
        username: reaction.username ?? 'Unknown',
        avatar: reaction.userImage ?? reaction.avatar,
      });
    });

    // Convert map to array
    const result: Array<{ reaction_value: string; count: number; users: Array<{ user_id: string; username: string; avatar?: string }> }> = [];
    groupedMap.forEach((users, reaction_value) => {
      result.push({
        reaction_value,
        count: users.length,
        users,
      });
    });

    return result;
  }

  /**
   * Map API message type to Redux message type.
   * Normalizes to uppercase so both 'IMAGE' and 'image' from API work (receiver often gets lowercase).
   */
  private mapMessageType(apiType: string): Message['type'] {
    const typeMap: Record<string, Message['type']> = {
      'TEXT': 'text',
      'IMAGE': 'image',
      'VIDEO': 'video',
      'AUDIO': 'audio',
      'FILE': 'file',
      'STICKER': 'image', // Map sticker to image for now
      'TRANSACTION': 'transaction',
    };
    const key = apiType && typeof apiType === 'string' ? apiType.toUpperCase() : '';
    return typeMap[key] || 'text';
  }
}

/**
 * Group Chat Flow
 */
export class GroupChatFlow {
  private dispatch: AppDispatch;
  private currentUserId: string | null;

  constructor(dispatch: AppDispatch, currentUserId?: string | null) {
    this.dispatch = dispatch;
    this.currentUserId = currentUserId || null;
  }

  /**
   * Get all groups
   */
  async loadGroups(): Promise<Chat[]> {
    try {
      const response = await getGroups();

      if (!response.success || !response.groups) {
        throw new Error('Failed to load groups');
      }

      // Convert to chat format
      const chats = response.groups.map(group => this.convertGroupToChat(group));

      this.dispatch(setChatsAction(chats));

      return chats;
    } catch (error) {
      console.error('Error loading groups:', error);
      throw error;
    }
  }

  /**
   * Create a new group
   */
  async createGroup(
    name: string,
    memberIds: string[],
    avatar?: string,
    description?: string,
    type: 'DIRECT' | 'GROUP' | 'CHANNEL' = 'GROUP'
  ): Promise<Chat> {
    try {
      const response = await createGroup({
        type,
        name,
        member_ids: memberIds,
        avatar,
        description
      });

      if (!response.success || !response.group) {
        throw new Error('Failed to create group');
      }

      const chat = this.convertGroupToChat(response.group);
      this.dispatch(addChatAction(chat));

      // Subscribe to group WebSocket updates
      chatWebSocket.subscribe(response.group.id);

      return chat;
    } catch (error) {
      console.error('Error creating group:', error);
      throw error;
    }
  }

  /**
   * Load messages for a group
   * @param memberCount - optional; used for read-status (message READ only when all members have read). Pass chat.members?.length from caller.
   */
  async loadMessages(groupId: string, limit: number = 50, before?: string, memberCount?: number) {
    try {
      const response = await getMessages(groupId, { limit, before });

      if (!response.success) {
        throw new Error('Failed to load messages');
      }

      // Handle empty messages array - this is valid (no messages yet)
      const messages = response.messages || [];

      // Convert API messages to Redux format (pass memberCount so conversion doesn't depend on store)
      const reduxMessages = messages.map(msg => this.convertToReduxMessage(msg, { memberCount }));


      // Merge with existing Redux messages so socket-only messages (e.g. just received) are not dropped
      this.dispatch(mergeMessagesAction({ chatId: groupId, messages: reduxMessages }));

      return reduxMessages;
    } catch (error) {
      console.error('Error loading messages:', error);
      throw error;
    }
  }

  /**
   * Send a message to group (via REST API)
   */
  async sendMessage(
    groupId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string,
    mentionedUserIds?: string[]
  ): Promise<Message> {
    try {
      const response = await sendMessageAPI(groupId, {
        content,
        message_type: messageType,
        media_ids: mediaIds,
        reply_to: replyTo,
        ...(mentionedUserIds != null && mentionedUserIds.length > 0 && { mentioned_user_ids: mentionedUserIds })
      });

      if (!response.success || !response.message) {
        throw new Error('Failed to send message');
      }

      const reduxMessage = this.convertToReduxMessage(response.message);
      this.dispatch(addMessageAction(reduxMessage));

      return reduxMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  /**
   * Send a message via WebSocket
   */
  async sendMessageViaWebSocket(
    groupId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string,
    mentionedUserIds?: string[]
  ): Promise<void> {
    await chatWebSocket.sendMessage(groupId, {
      content,
      messageType,
      mediaIds,
      replyTo,
      mentionedUserIds
    });
  }

  /**
   * Subscribe to group updates
   */
  subscribeToGroup(groupId: string): void {
    chatWebSocket.subscribe(groupId);
  }

  /**
   * Unsubscribe from group updates
   */
  unsubscribeFromGroup(groupId: string): void {
    chatWebSocket.unsubscribe(groupId);
  }

  /**
   * Mark messages as read
   */
  async markAsRead(groupId: string, messageIds?: string[]) {
    try {
      // Don't update unread count here - wait for message_read WebSocket event
      // The unread_count will be updated to 0 when message_read event is received
      if (messageIds && messageIds.length > 0) {
        // Mark specific messages as read via API
        // Call API for each message
        const promises = messageIds.map(messageId =>
          markMessageAsReadAPI(groupId, messageId).catch(err => {
            console.warn(`Failed to mark message ${messageId} as read:`, err);
            return null;
          })
        );
        await Promise.all(promises);
      } else {
        // Mark all messages as read
        const response = await markAllMessagesAsReadAPI(groupId);
        if (!response.success) {
          throw new Error('Failed to mark all messages as read');
        }
        console.log(`✅ Marked ${response.count} messages as read in group`);
      }

      // Update messages as read in Redux
      this.dispatch(markMessagesAsReadAction({ chatId: groupId, messageIds }));
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  /**
   * Convert API group to chat format
   */
  private convertGroupToChat(group: any): Chat {
    // Only extract member IDs for group chats (not DIRECT)
    // Members should only be shown for GROUP and CHANNEL types
    const memberIds = group.type !== 'DIRECT' && group.members && Array.isArray(group.members)
      ? group.members.map((member: any) => member.user_id || member.id || member)
      : [];

    let otherUserId: string | undefined;
    let otherUserUsername: string | undefined;
    let otherUserAvatar: string | undefined;
    
    if (group.type === 'DIRECT' && group.members && Array.isArray(group.members)) {
      const otherMember = group.members.find((member: any) => {
        const memberId = member.user_id || member.id || member;
        return memberId !== this.currentUserId;
      });
      
      if (otherMember) {
        otherUserId = otherMember.user_id || otherMember.id || otherMember;
        otherUserUsername = otherMember.username || otherMember.name || group.name;
        otherUserAvatar = otherMember.avatar || otherMember.userImage || group.avatar;
      }
    }

    return {
      id: group.id,
      name: group.name || 'Unnamed Group',
      avatar: group.avatar || undefined,
      isGroup: group.type !== 'DIRECT', // DIRECT is one-on-one, others are groups
      members: group.type !== 'DIRECT' ? memberIds : undefined, // Only store members for group chats
      otherUserId: group.type === 'DIRECT' ? otherUserId : undefined,
      otherUserUsername: group.type === 'DIRECT' ? otherUserUsername : undefined,
      otherUserAvatar: group.type === 'DIRECT' ? otherUserAvatar : undefined,
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      createdAt: new Date(group.created_at || Date.now()).getTime(),
      updatedAt: new Date(group.updated_at || Date.now()).getTime()
    };
  }

  /**
   * Convert API message format to Redux format
   * @param options.memberCount - optional; for groups, message is READ only when read_receipts from all (memberCount - 1) others. Pass from caller so conversion doesn't depend on store.
   */
  convertToReduxMessage(apiMessage: any, options?: { memberCount?: number }): Message {
    // Map message type
    const messageType = this.mapMessageType(apiMessage.message_type || apiMessage.type);

    // Handle media - media_ids and attachments from API
    let mediaUrl: string | undefined;
    const mediaIds = apiMessage.media_ids && Array.isArray(apiMessage.media_ids) ? apiMessage.media_ids : [];
    const { attachments: mappedAttachments, mediaItems } = mapMessageAttachments(apiMessage.attachments || []);
    const firstAttGroup = apiMessage.attachments?.[0];
    if (mappedAttachments.length > 0) {
      const first = mappedAttachments[0];
      if (first.type === 'IMAGE' || first.type === 'image' || first.type === 'VIDEO' || first.type === 'video') {
        mediaUrl = first.url || (mediaIds.length > 0 ? `media/${mediaIds[0]}` : undefined);
      }
    }
    if (!mediaUrl && mediaIds.length > 0) {
      mediaUrl = `media/${mediaIds[0]}`;
    }

    // For file messages, derive fileUrl, fileName, fileSize from first attachment when not on message root
    const fileUrlGroup = apiMessage.file_url ?? firstAttGroup?.url;
    const fileNameGroup =
      apiMessage.file_name ??
      firstAttGroup?.file_name ??
      (typeof firstAttGroup?.metadata === 'object' ? firstAttGroup.metadata?.file_name : undefined) ??
      (firstAttGroup?.url ? String(firstAttGroup.url).split('/').pop() : undefined);
    const rawFileSizeGroup = apiMessage.file_size ?? firstAttGroup?.size_bytes;
    const fileSizeGroup = rawFileSizeGroup != null ? (typeof rawFileSizeGroup === 'number' ? rawFileSizeGroup : Number(rawFileSizeGroup)) : undefined;

    // Determine if message is sent by current user by comparing sender_id or sender_user_id
    const isSent = this.currentUserId ?
      (apiMessage.sender_id === this.currentUserId || apiMessage.sender_user_id === this.currentUserId) :
      false;

    console.log(apiMessage,'apiMessage');
    const readReceiptsList = apiMessage.read_receipts && Array.isArray(apiMessage.read_receipts) ? apiMessage.read_receipts : [];
    const hasReadReceipts = readReceiptsList.length > 0;

    // In groups, message is READ only when ALL members (except sender) have read. Use passed memberCount so conversion doesn't depend on store (avoids inconsistent reactions/read state per client).
    const memberCount = options?.memberCount ?? 0;
    const expectedReadCount = memberCount > 0 ? memberCount - 1 : 0; // exclude sender
    const allMembersRead = expectedReadCount > 0 && readReceiptsList.length >= expectedReadCount;

    let status: 'SENT' | 'DELIVERED' | 'READ' = apiMessage.status || 'SENT';
    if (isSent && (expectedReadCount === 0 ? hasReadReceipts : allMembersRead)) {
      status = 'READ';
    }

    const isRead = status === 'READ';

    // Handle forwarded message
    let forwardedFrom: { chatId: string; chatName: string } | undefined;
    if (apiMessage.forward_from) {
      forwardedFrom = {
        chatId: apiMessage.forward_from,
        chatName: 'Forwarded Chat' // Will be populated from chat data if available
      };
    }

    const rawReactions = apiMessage.reactions ?? apiMessage.message_reactions ?? (typeof apiMessage.message === 'object' && apiMessage.message?.reactions) ?? [];
    const reactions = this.groupReactions(Array.isArray(rawReactions) ? rawReactions : []);

    // Map read receipts
    const readReceipts = apiMessage.read_receipts && Array.isArray(apiMessage.read_receipts)
      ? apiMessage.read_receipts.map((receipt: any) => ({
        user_id: receipt.user_id,
        username: receipt.username,
        name: receipt.name ?? undefined,
        userImage: receipt.userImage,
        read_at: receipt.read_at,
      }))
      : [];

    const mentions = apiMessage.mentions && Array.isArray(apiMessage.mentions)
      ? apiMessage.mentions.map((m: any) => ({
          user_id: m.user_id ?? m.userId ?? '',
          name: m.name ?? undefined,
          username: m.username ?? undefined,
          avatar: m.avatar ?? undefined,
        }))
      : undefined;

    const metadata: Record<string, any> | undefined = (() => {
      const base = (apiMessage.metadata && typeof apiMessage.metadata === 'object') ? { ...apiMessage.metadata } : {};
      if (apiMessage.transaction) {
        base.transaction = apiMessage.transaction;
      }
      return Object.keys(base).length ? base : undefined;
    })();

    const result: Message = {
      id: apiMessage.id,
      chatId: apiMessage.chat_group_id || apiMessage.chatId,
      senderId: apiMessage.sender_id || apiMessage.sender_user_id,
      senderName: apiMessage.sender_name || apiMessage.sender_username || 'Unknown',
      senderAvatar: apiMessage.sender_avatar,
      content: apiMessage.content || '',
      type: messageType,
      timestamp: (typeof apiMessage.timestamp === 'number' ? apiMessage.timestamp : undefined) || parseUTCTimestamp(apiMessage.created_at || apiMessage.timestamp),
      isRead: isRead,
      isSent: isSent,
      isEdited: apiMessage.is_edited || false,
      isDeleted: apiMessage.is_deleted || false,
      status: status,
      linkPreview: apiMessage.content_ref?.link_preview || apiMessage.link_preview,
      mediaUrl: mediaUrl || apiMessage.media_url,
      mediaIds: mediaIds,
      mediaItems: mediaItems.length > 0 ? mediaItems : undefined,
      attachments: mappedAttachments.length > 0 ? mappedAttachments : undefined,
      encrypted_content: apiMessage.encrypted_content ?? undefined,
      encryption_metadata: apiMessage.encryption_metadata ?? undefined,
      fileUrl: fileUrlGroup || undefined,
      fileName: fileNameGroup || undefined,
      fileSize: fileSizeGroup && !Number.isNaN(fileSizeGroup) ? fileSizeGroup : undefined,
      replyTo: apiMessage.reply_to,
      forwardedFrom: forwardedFrom,
      reactions: reactions,
      isPinnedForMe: apiMessage.is_pinned_for_me || apiMessage.isPinnedForMe || false,
      isPinnedForEveryone: apiMessage.is_pinned_for_everyone || apiMessage.isPinnedForEveryone || false,
      pinnedAt: apiMessage.pinned_at || apiMessage.pinnedAt || null,
      readReceipts: readReceipts,
      mentions,
      metadata,
      createdAt: apiMessage.created_at,
      updatedAt: apiMessage.updated_at,
    };

    // Log pinned status for debugging
    if (result.isPinnedForMe || result.isPinnedForEveryone) {
      console.log('📌 Message converted with pinned status (Group):', {
        messageId: result.id,
        isPinnedForMe: result.isPinnedForMe,
        isPinnedForEveryone: result.isPinnedForEveryone,
        pinnedAt: result.pinnedAt
      });
    }

    return result;
  }

  /**
   * Group reactions by reaction_value
   * API returns: [{ userId, username, userImage, reaction_value, created_at }]
   * We need: [{ reaction_value, count, users: [{ user_id, username, avatar }] }]
   */
  private groupReactions(reactions: any[]): Array<{ reaction_value: string; count: number; users: Array<{ user_id: string; username: string; avatar?: string }> }> {
    if (!reactions || !Array.isArray(reactions) || reactions.length === 0) {
      return [];
    }

    // Check if reactions are already grouped (have 'users' array)
    if (reactions[0]?.users && Array.isArray(reactions[0].users)) {
      // Already grouped format - support both snake_case and camelCase from API
      return reactions.map((reaction: any) => ({
        reaction_value: reaction.reaction_value ?? reaction.reactionValue ?? '',
        count: reaction.count ?? reaction.users?.length ?? 0,
        users: Array.isArray(reaction.users) ? reaction.users.map((user: any) => ({
          user_id: user.user_id ?? user.userId ?? '',
          username: user.username ?? 'Unknown',
          avatar: user.avatar ?? user.userImage,
        })) : [],
      }));
    }

    // Individual reactions format - need to group by reaction_value
    const groupedMap = new Map<string, Array<{ user_id: string; username: string; avatar?: string }>>();

    reactions.forEach((reaction: any) => {
      const reactionValue = reaction.reaction_value ?? reaction.reactionValue;
      if (!reactionValue) return;

      if (!groupedMap.has(reactionValue)) {
        groupedMap.set(reactionValue, []);
      }

      groupedMap.get(reactionValue)!.push({
        user_id: reaction.userId ?? reaction.user_id,
        username: reaction.username ?? 'Unknown',
        avatar: reaction.userImage ?? reaction.avatar,
      });
    });

    // Convert map to array
    const result: Array<{ reaction_value: string; count: number; users: Array<{ user_id: string; username: string; avatar?: string }> }> = [];
    groupedMap.forEach((users, reaction_value) => {
      result.push({
        reaction_value,
        count: users.length,
        users,
      });
    });

    return result;
  }

  /**
   * Map API message type to Redux message type
   */
  private mapMessageType(apiType: string): Message['type'] {
    const typeMap: Record<string, Message['type']> = {
      'TEXT': 'text',
      'IMAGE': 'image',
      'VIDEO': 'video',
      'AUDIO': 'audio',
      'FILE': 'file',
      'STICKER': 'image',
      'TRANSACTION': 'transaction',
    };

    return typeMap[apiType] || 'text';
  }
}

