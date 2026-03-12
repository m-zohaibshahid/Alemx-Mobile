import chatClient from './client';
import { ChatConfig } from './config';

// Types
export type PresenceStatus = 'online' | 'offline' | 'away' | 'busy';

export interface Presence {
  user_id: string;
  status: PresenceStatus;
  last_seen?: string;
  updated_at?: string;
}

export interface GetMyPresenceResponse {
  success: boolean;
  presence: Presence;
}

export interface UpdateMyPresenceRequest {
  status: PresenceStatus;
}

export interface UpdateMyPresenceResponse {
  success: boolean;
  presence: Presence;
  message?: string;
}

export interface GetUsersPresenceResponse {
  success: boolean;
  presence: Presence[]; // Note: API returns "presence" (singular) but it's an array
}

/**
 * Get current user's presence
 * Retrieves the presence status of the currently authenticated user.
 */
export async function getMyPresence(): Promise<GetMyPresenceResponse> {
  const response = await chatClient.get<GetMyPresenceResponse>(ChatConfig.getMyPresence);
  return response.data;
}

/**
 * Update current user's presence
 * Updates the presence status of the currently authenticated user.
 */
export async function updateMyPresence(
  status: PresenceStatus
): Promise<UpdateMyPresenceResponse> {
  const response = await chatClient.put<UpdateMyPresenceResponse>(
    ChatConfig.updateMyPresence,
    { status }
  );
  return response.data;
}

/**
 * Get presence for multiple users
 * Retrieves the presence status for a list of user IDs.
 * Uses query parameter with comma-separated user IDs (e.g., "user1,user2,user3")
 */
export async function getUsersPresence(
  userIds: string[]
): Promise<GetUsersPresenceResponse> {
  // Convert array to comma-separated string for query parameter
  const userIdsString = userIds.join(',');
  const response = await chatClient.get<GetUsersPresenceResponse>(
    ChatConfig.getUsersPresence,
    {
      params: {
        user_ids: userIdsString
      }
    }
  );
  return response.data;
}

