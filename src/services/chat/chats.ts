import chatClient from './client';
import { ChatConfig } from './config';
import type { MessageType } from './websocket';

// Types
export interface LastMessage {
  id: string;
  content: string;
  /** Preview text for chat list (e.g. "You've sent 0.1 USDXM"). When present, preferred over content for list display. */
  preview_text?: string | null;
  message_type: string;
  sender_id: string;
  sender_user_id?: string;
  sender_username?: string;   
  sender_avatar?: string;     
  created_at: string;
  status?: 'SENT' | 'DELIVERED' | 'READ'; // Status of the message (if sent by current user)
}

export interface ChatListItem {
  // API currently returns either group_id or chat_id; support both
  group_id?: string;
  chat_id?: string;
  group_type: 'DIRECT' | 'GROUP' | 'CHANNEL';
  group_name?: string;      // legacy
  display_name?: string;    // new shape
  group_avatar?: string;    // legacy
  display_avatar?: string;  // new shape
  last_message?: LastMessage | null;
  unread_count: number;
  updated_at: string;
}

export interface GetChatsResponse {
  success: boolean;
  chats: ChatListItem[];
}

export interface ChatPreviewLastMessage {
  text: string;
  sender_username?: string;
  created_at: string;
}

export interface ChatPreviewItem {
  chat_id: string;
  group_type: 'DIRECT' | 'GROUP' | 'CHANNEL';
  display_name: string;
  display_avatar: string;
  last_message: ChatPreviewLastMessage | null;
  unread_count: number;
  is_pinned: boolean;
  is_muted: boolean;
  updated_at: string;
}

export interface GetChatPreviewResponse {
  success: boolean;
  chats: ChatPreviewItem[];
  total_unread?: number;
  [key: string]: unknown;
}

export interface ApiMessage {
  id: string;
  chat_group_id: string;
  sender_id: string;
  sender_user_id?: string;
  sender_username?: string;   
  sender_avatar?: string;     
  content: string;
  message_type: MessageType;
  paid_type: 'FREE' | 'PAID';
  price_amount: number;
  currency: string;
  media_ids?: string[];
  content_ref?: any;
  metadata?: any;
  reply_to?: string;
  forward_from?: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  is_edited: boolean;
  created_at: string;
  updated_at: string;
}

export interface GetMessagesResponse {
  success: boolean;
  messages: ApiMessage[];
}

export interface GetMessagesParams {
  limit?: number; // Default: 50
  before?: string; // Message ID to paginate before (for loading older messages)
}

export interface SendMessageRequest {
  content: string;
  message_type: MessageType;
  media_ids?: string[];
  reply_to?: string;
  mentioned_user_ids?: string[];
}

export interface SendMessageResponse {
  success: boolean;
  message: ApiMessage;
}

export interface EditMessageRequest {
  content: string;
}

export interface EditMessageResponse {
  success: boolean;
  message: ApiMessage;
}

// Re-export group creation so imports from "./chats" continue to work
export { createGroup } from './groups';

export interface PinChatResponse {
  success: boolean;
  message?: string;
}

export interface UnpinChatResponse {
  success: boolean;
  message?: string;
}

export interface BulkPinChatsRequest {
  chat_ids: string[];
}

export interface BulkUnpinChatsRequest {
  chat_ids: string[];
}

export interface BulkPinChatsResponse {
  success: boolean;
  message?: string;
}

export interface BulkUnpinChatsResponse {
  success: boolean;
  message?: string;
}

export interface ShareableItem {
  id: string;
  type: 'user' | 'group';
  name: string;
  avatar: string;
  user_id?: string;
  group_id?: string;
  last_interaction?: string;
}

export interface GetShareableResponse {
  success: boolean;
  items: ShareableItem[];
  total: number;
}

export interface GetShareableParams {
  search?: string;
  limit?: number;
}

// Global message search (GET /api/chats/messages/search)
export interface GlobalMessageSearchChat {
  chat_id: string;
  group_type: 'DIRECT' | 'GROUP' | 'CHANNEL';
  display_name: string;
  display_avatar: string;
  other_user_id?: string;
  other_user_name?: string;
  other_user_username?: string;
  other_user_avatar?: string;
}

export interface GlobalMessageSearchMessage {
  id: string;
  chat_group_id: string;
  sender_id: string;
  sender_name: string;
  sender_username: string;
  sender_avatar: string;
  content: string;
  message_type: string;
  is_edited: boolean;
  created_at: string;
}

export interface GlobalMessageSearchResult {
  chat: GlobalMessageSearchChat;
  message: GlobalMessageSearchMessage;
}

export interface GlobalMessageSearchResponse {
  success: boolean;
  results: GlobalMessageSearchResult[];
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}

/**
 * Get chat list
 * Returns list of all chats for the current user with last message and unread count
 */
/**
 * Get shareable list (people + groups) for sharing content.
 * Sorted by most recent interaction.
 */
export async function getShareable(params?: GetShareableParams): Promise<GetShareableResponse> {
  const response = await chatClient.get<GetShareableResponse>(ChatConfig.getShareable, {
    params: { search: params?.search, limit: params?.limit ?? 100 },
  });
  return response.data;
}

export async function getChats(): Promise<GetChatsResponse> {
  try {
    console.log('📋 [getChats API] Endpoint:', ChatConfig.getChats);
    const response = await chatClient.get<GetChatsResponse>(ChatConfig.getChats);
    console.log('📋 [getChats API] Full response data:', JSON.stringify(response, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ [getChats API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    throw error;
  }
}

/**
 * Get chat preview (e.g. for home screen).
 */
export async function getChatPreview(): Promise<GetChatPreviewResponse> {
  const response = await chatClient.get<GetChatPreviewResponse>(ChatConfig.getChatPreview);
  return response.data;
}

/**
 * Global search across all chats (WhatsApp/Telegram-style).
 * Only returns messages from chats where the current user is a member.
 */
export async function searchMessages(
  q: string,
  limit?: number
): Promise<GlobalMessageSearchResponse> {
  try {
    const response = await chatClient.get<GlobalMessageSearchResponse>(
      ChatConfig.searchMessages,
      { params: { q, limit: limit ?? 50 } }
    );
    return response.data;
  } catch (error: any) {
    console.error(
      '❌ [searchMessages API] Error:',
      JSON.stringify(error.response?.data, null, 2)
    );
    throw error;
  }
}

/**
 * Get messages for a group
 * Retrieves messages for a specific chat group with pagination support
 */
export async function getMessages(
  groupId: string,
  params?: GetMessagesParams
): Promise<GetMessagesResponse> {
  const endpoint = ChatConfig.getMessages.replace(':groupId', groupId);
  
  try {
    console.log('💬 [getMessages API] Endpoint:', endpoint);
    console.log('💬 [getMessages API] Params:', JSON.stringify(params, null, 2));
    
    const response = await chatClient.get<GetMessagesResponse>(endpoint, { params });
    console.log('💬 [getMessages API] Full response data:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ [getMessages API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [getMessages API] Endpoint:', endpoint);
    throw error;
  }
}

/**
 * Create message
 * Creates a new message in a chat group. Automatically broadcasts via WebSocket.
 */
export async function sendMessage(
  groupId: string,
  data: SendMessageRequest
): Promise<SendMessageResponse> {
  const endpoint = ChatConfig.sendMessage.replace(':groupId', groupId);
  
  try {
    console.log('📤 [sendMessage] Endpoint:', endpoint);
    const response = await chatClient.post<SendMessageResponse>(endpoint, data);
    
    console.log('📤 [sendMessage] Response data:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ [sendMessage] Error:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      responseData: error.response?.data,
      endpoint: endpoint,
      groupId: groupId,
      requestData: data,
    });
    throw error;
  }
}

/**
 * Edit message
 * Edits message content. Only the sender can edit their own messages. Only text messages can be edited.
 */
export async function editMessage(
  groupId: string,
  messageId: string,
  data: EditMessageRequest
): Promise<EditMessageResponse> {
  let endpoint = ChatConfig.editMessage.replace(':groupId', groupId);
  endpoint = endpoint.replace(':messageId', messageId);
  const response = await chatClient.put<EditMessageResponse>(endpoint, data);
  return response.data;
}

/**
 * Delete message
 * Supports two deletion types:
 * - 'soft_delete' (default): Deletes for everyone, only sender can perform
 * - 'delete_for_me': Deletes only for current user, any user can perform
 * Broadcasts deletion via WebSocket.
 */
export async function deleteMessage(
  groupId: string,
  messageId: string,
  deletionType: 'soft_delete' | 'delete_for_me' = 'soft_delete'
): Promise<void> {
  let endpoint = ChatConfig.deleteMessage.replace(':groupId', groupId);
  endpoint = endpoint.replace(':messageId', messageId);
  
  // Pass deletion_type as query parameter
  await chatClient.delete(endpoint, {
    params: {
      deletion_type: deletionType
    }
  });
}

/**
 * Pin a chat
 * Pins a chat for the current user. Pinned chats appear at the top of the chat list.
 * Only the user who pins the chat will see it pinned (per-user pinning).
 */
export async function pinChat(groupId: string): Promise<PinChatResponse> {
  const endpoint = ChatConfig.pinChat.replace(':groupId', groupId);
  const response = await chatClient.post<PinChatResponse>(endpoint);
  return response.data;
}

/**
 * Unpin a chat
 * Unpins a previously pinned chat for the current user.
 * The chat will return to its normal position in the chat list.
 */
export async function unpinChat(groupId: string): Promise<UnpinChatResponse> {
  const endpoint = ChatConfig.unpinChat.replace(':groupId', groupId);
  const response = await chatClient.post<UnpinChatResponse>(endpoint);
  return response.data;
}

/**
 * Bulk pin multiple chats
 * Pins multiple chats for the current user.
 */
export async function bulkPinChats(chatIds: string[]): Promise<BulkPinChatsResponse> {
  try {
    const response = await chatClient.post<BulkPinChatsResponse>(
      ChatConfig.bulkPinChats,
      { chat_ids: chatIds }
    );
    console.log('📌 [bulkPinChats API] Response success:', response.data.success);
    return response.data;
  } catch (error: any) {
    console.error('❌ [bulkPinChats API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [bulkPinChats API] Chat IDs:', chatIds);
    throw error;
  }
}

/**
 * Bulk unpin multiple chats
 * Unpins multiple chats for the current user.
 */
export async function bulkUnpinChats(chatIds: string[]): Promise<BulkUnpinChatsResponse> {
  try {
    const response = await chatClient.post<BulkUnpinChatsResponse>(
      ChatConfig.bulkUnpinChats,
      { chat_ids: chatIds }
    );
    console.log('📌 [bulkUnpinChats API] Response success:', response.data.success);
    return response.data;
  } catch (error: any) {
    console.error('❌ [bulkUnpinChats API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [bulkUnpinChats API] Chat IDs:', chatIds);
    throw error;
  }
}

export interface MuteChatRequest {
  duration?: '1h' | '8h' | '1d' | '3d' | 'forever' | 'custom';
  custom_timestamp?: string; // ISO 8601 format, required if duration is 'custom'
}

export interface MuteChatResponse {
  success: boolean;
  message?: string;
  muted_until?: string | null;
  is_muted?: boolean;
}

export interface UnmuteChatResponse {
  success: boolean;
  message?: string;
  muted_until?: string | null;
  is_muted?: boolean;
}

/**
 * Mute a chat
 * Mutes notifications for a chat. Messages will still be delivered and the chat will still appear in the chat list, but notifications will be suppressed.
 * 
 * @param groupId - Chat group ID
 * @param data - Mute configuration with duration and optional custom timestamp
 */
export async function muteChat(
  groupId: string,
  data: MuteChatRequest
): Promise<MuteChatResponse> {
  const endpoint = ChatConfig.muteChat.replace(':groupId', groupId);
  const response = await chatClient.post<MuteChatResponse>(endpoint, data);
  return response.data;
}

/**
 * Unmute a chat
 * Unmutes a chat for the current user. Notifications will be sent again for new messages.
 * 
 * @param groupId - Chat group ID
 */
export async function unmuteChat(groupId: string): Promise<UnmuteChatResponse> {
  const endpoint = ChatConfig.unmuteChat.replace(':groupId', groupId);
  const response = await chatClient.post<UnmuteChatResponse>(endpoint);
  return response.data;
}

export interface GetAutoDeleteResponse {
  success: boolean;
  auto_delete_after?: number;
  duration?: string;
  message?: string;
}

/**
 * Get auto-delete settings for a chat
 * Called when user opens the message screen; store result in Redux.
 */
export async function getAutoDelete(groupId: string): Promise<GetAutoDeleteResponse> {
  const endpoint = ChatConfig.getAutoDelete.replace(':groupId', groupId);
  const response = await chatClient.get<GetAutoDeleteResponse>(endpoint);
  return response.data;
}

export interface SetAutoDeleteRequest {
  duration: 'off' | '1d' | '1w' | '1m' | '3m' | '6m' | '1y';
}

export interface SetAutoDeleteResponse {
  success: boolean;
  auto_delete_after?: number;
  duration?: string;
  message?: string;
}

/**
 * Set auto-delete duration for a chat
 * Sets the auto-delete duration for a chat. Messages older than the specified duration will be automatically deleted.
 * 
 * @param groupId - Chat group ID
 * @param data - Auto-delete configuration with duration
 */
export async function setAutoDelete(
  groupId: string,
  data: SetAutoDeleteRequest
): Promise<SetAutoDeleteResponse> {
  const endpoint = ChatConfig.setAutoDelete.replace(':groupId', groupId);
  const response = await chatClient.put<SetAutoDeleteResponse>(endpoint, data);
  return response.data;
}

export interface DeleteChatFromMyListResponse {
  success: boolean;
  message?: string;
}

export interface ClearMessagesResponse {
  success: boolean;
  message?: string;
  cleared_count?: number;
}

/**
 * Clear all messages in a chat (for the current user only)
 * Marks all non-deleted messages as deleted_for_me. Other participants are not affected.
 * The chat stays in the current user's chat list.
 */
export async function clearMessages(groupId: string): Promise<ClearMessagesResponse> {
  const endpoint = ChatConfig.clearMessages.replace(':groupId', groupId);
  const response = await chatClient.post<ClearMessagesResponse>(endpoint);
  return response.data;
}

/**
 * Delete chat from my list
 * Removes a chat from the current user's chat list without actually deleting the group.
 * - For GROUP chats: User must have left the group first (returns 403 if still a member)
 * - For DIRECT chats: User can delete from list even while still a member
 * Only affects the current user's view (other users still see the chat)
 */
export async function deleteChatFromMyList(groupId: string): Promise<DeleteChatFromMyListResponse> {
  const endpoint = ChatConfig.deleteChatFromMyList.replace(':groupId', groupId);
  const response = await chatClient.delete<DeleteChatFromMyListResponse>(endpoint);
  return response.data;
}

export interface PinMessageRequest {
  pin_type: 'for_me' | 'for_everyone';
}

export interface PinMessageResponse {
  success: boolean;
  message?: string;
}

export interface UnpinMessageRequest {
  pin_type: 'for_me' | 'for_everyone';
}

export interface UnpinMessageResponse {
  success: boolean;
  message?: string;
}

/**
 * Pin a message
 * Supports two pin types:
 * - 'for_me': Any user can pin messages for themselves, only visible to the user who pinned it
 * - 'for_everyone': Only the message sender or group admin can pin for everyone, visible to all group members
 */
export async function pinMessage(
  groupId: string,
  messageId: string,
  pinType: 'for_me' | 'for_everyone' = 'for_me'
): Promise<PinMessageResponse> {
  let endpoint = ChatConfig.pinMessage.replace(':groupId', groupId);
  endpoint = endpoint.replace(':messageId', messageId);
  const response = await chatClient.post<PinMessageResponse>(endpoint, {
    pin_type: pinType
  });
  return response.data;
}

/**
 * Unpin a message
 * Supports two unpin types:
 * - 'for_me': Any user can unpin messages they pinned for themselves
 * - 'for_everyone': Only the message sender or group admin can unpin for everyone
 */
export async function unpinMessage(
  groupId: string,
  messageId: string,
  pinType: 'for_me' | 'for_everyone' = 'for_me'
): Promise<UnpinMessageResponse> {
  let endpoint = ChatConfig.unpinMessage.replace(':groupId', groupId);
  endpoint = endpoint.replace(':messageId', messageId);
  const response = await chatClient.post<UnpinMessageResponse>(endpoint, {
    pin_type: pinType
  });
  return response.data;
}

export interface ReportMessageRequest {
  category: string;
  subcategory?: string;
}

export interface ReportMessageResponse {
  success: boolean;
  message?: string;
}

export interface MarkChatAsUnreadResponse {
  success: boolean;
  message: string;
  force_unread_until: string; 
}

/**
 * Report a message for inappropriate content
 * Users can report messages they have access to. Each user can only report a message once.
 * 
 * @param groupId - Chat group ID
 * @param messageId - Message ID to report
 * @param category - Required category (e.g., "SPAM", "HARASSMENT", "VIOLENCE")
 * @param subcategory - Optional subcategory for more specific classification
 */
export async function reportMessage(
  groupId: string,
  messageId: string,
  category: string,
  subcategory?: string
): Promise<ReportMessageResponse> {
  let endpoint = ChatConfig.reportMessage.replace(':groupId', groupId);
  endpoint = endpoint.replace(':messageId', messageId);
  const response = await chatClient.post<ReportMessageResponse>(endpoint, {
    category,
    subcategory
  });
  return response.data;
}

/**
 * Mark chat as unread (WhatsApp-style)
 * This is a local-only inbox badge override that:
 * - Does NOT change message read receipts (blue ticks remain unchanged)
 * - Does NOT affect other users
 * - Only affects the unread count badge in your inbox for this chat
 * - Chat will show as unread (bold) in your chat list until you open it or mark it as read
 * 
 * @param groupId - Chat group ID
 */
export async function markChatAsUnread(
  groupId: string
): Promise<MarkChatAsUnreadResponse> {
  const endpoint = ChatConfig.markChatAsUnread.replace(':groupId', groupId);
  const response = await chatClient.post<MarkChatAsUnreadResponse>(endpoint);
  return response.data;
}
