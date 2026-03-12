import chatClient from './client';
import { ChatConfig } from './config';

// Types
export interface Reaction {
  reaction_value: string;
  count: number;
  users: string[]; // Array of user IDs who reacted with this emoji
}

export interface GetReactionsResponse {
  success: boolean;
  reactions: Reaction[];
}

export interface AddReactionRequest {
  reaction_value: string;
}

export interface AddReactionResponse {
  success: boolean;
  message?: string;
}

export interface RemoveReactionResponse {
  success: boolean;
  message: string;
}

/**
 * Get reactions for a message
 * Retrieves all reactions for a specific message in a chat group.
 */
export async function getReactions(
  groupId: string,
  messageId: string
): Promise<GetReactionsResponse> {
  const endpoint = ChatConfig.getReactions
    .replace(':groupId', groupId)
    .replace(':messageId', messageId);
  const response = await chatClient.get<GetReactionsResponse>(endpoint);
  return response.data;
}

/**
 * Add reaction to a message
 * Adds a reaction (emoji) to a specific message in a chat group.
 */
export async function addReaction(
  groupId: string,
  messageId: string,
  reactionValue: string
): Promise<AddReactionResponse> {
  const endpoint = ChatConfig.addReaction
    .replace(':groupId', groupId)
    .replace(':messageId', messageId);
  const response = await chatClient.post<AddReactionResponse>(endpoint, {
    reaction_value: reactionValue
  });
  return response.data;
}

/**
 * Remove reaction from a message
 * Removes a specific reaction from a message in a chat group.
 */
export async function removeReaction(
  groupId: string,
  messageId: string,
  reactionValue: string
): Promise<RemoveReactionResponse> {
  const endpoint = ChatConfig.removeReaction
    .replace(':groupId', groupId)
    .replace(':messageId', messageId)
    .replace(':reactionValue', encodeURIComponent(reactionValue));
  const response = await chatClient.delete<RemoveReactionResponse>(endpoint);
  return response.data;
}
