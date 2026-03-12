import chatClient from './client';
import { ChatConfig } from './config';

// Types
export interface ReadReceipt {
  id: string;
  message_id: string;
  user_id: string;
  read_at: string;
}

export interface MarkMessageAsReadResponse {
  success: boolean;
  read_receipt: ReadReceipt;
}

export interface MarkAllMessagesAsReadResponse {
  success: boolean;
  message: string;
  count: number;
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}

export interface MarkMessageAsDeliveredResponse {
  success: boolean;
  delivery_receipt?: {
    id: string;
    message_id: string;
    user_id: string;
    username: string;
    userImage: string;
    delivered_at: string;
  };
}

/**
 * Mark message as delivered (WhatsApp-style client ACK).
 * Call when the client receives a message (via WebSocket, REST fetch, or push).
 * Senders do not send delivery receipts for their own messages.
 */
export async function markMessageAsDelivered(
  groupId: string,
  messageId: string
): Promise<MarkMessageAsDeliveredResponse> {
  const endpoint = ChatConfig.markMessageAsDelivered
    .replace(':groupId', groupId)
    .replace(':messageId', messageId);
  const response = await chatClient.post<MarkMessageAsDeliveredResponse>(endpoint);
  return response.data;
}

/**
 * Mark message as read
 * Marks a specific message as read. Broadcasts read receipt via WebSocket.
 */
export async function markMessageAsRead(
  groupId: string, 
  messageId: string
): Promise<MarkMessageAsReadResponse> {
  const endpoint = ChatConfig.markMessageAsRead
    .replace(':groupId', groupId)
    .replace(':messageId', messageId);
  const response = await chatClient.post<MarkMessageAsReadResponse>(endpoint);
  return response.data;
}

/**
 * Mark all messages as read
 * Marks all unread messages in a group as read
 */
export async function markAllMessagesAsRead(
  groupId: string
): Promise<MarkAllMessagesAsReadResponse> {
  const endpoint = ChatConfig.markAllMessagesAsRead.replace(':groupId', groupId);
  const response = await chatClient.post<MarkAllMessagesAsReadResponse>(endpoint);
  return response.data;
}

