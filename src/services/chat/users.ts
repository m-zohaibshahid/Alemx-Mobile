import chatClient from './client';
import { ChatConfig } from './config';

// Types
export interface ChatUser {
  id: string;
  username: string;
  role: string;
  created_at: string;
  avatar: string;
  nickname: string;
  name: string;
}

export interface SyncUserResponse {
  success: boolean;
  user: ChatUser;
}

export interface GetUserResponse {
  success: boolean;
  user: ChatUser;
}

export interface UpdateUserRequest {
  username?: string;
  role?: string;
}

export interface UpdateUserResponse {
  success: boolean;
  user: ChatUser;
}

export interface SearchUsersParams {
  search?: string; // Search query to filter users by username
  limit?: number; // Maximum number of results (default: 50)
  offset?: number; // Offset for pagination (default: 0)
}

export interface SearchUsersResponse {
  success: boolean;
  users: ChatUser[];
  total: number;
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}

/**
 * Sync user from main API
 * No parameters needed - syncs automatically from main API
 */
export async function syncUser(): Promise<SyncUserResponse> {
  const response = await chatClient.post<SyncUserResponse>(ChatConfig.syncUser);
  console.log('Sync user response:', response.data);
  return response.data;
}

/**
 * Get current user
 * Auto-syncs if user doesn't exist
 */
export async function getCurrentUser(): Promise<GetUserResponse> {
  const response = await chatClient.get<GetUserResponse>(ChatConfig.getCurrentUser);
  return response.data;
}

/**
 * Update current user
 */
export async function updateCurrentUser(data: UpdateUserRequest): Promise<UpdateUserResponse> {
  const response = await chatClient.put<UpdateUserResponse>(ChatConfig.updateCurrentUser, data);
  return response.data;
}

/**
 * Search for users by username or list all users
 * Useful for creating new chats
 * 
 * @param params - Search parameters
 * @param params.search - Search query to filter users by username (optional)
 * @param params.limit - Maximum number of results (default: 50)
 * @param params.offset - Offset for pagination (default: 0)
 * @returns List of users matching the search criteria
 */
export async function searchUsers(params?: SearchUsersParams): Promise<SearchUsersResponse> {
  const response = await chatClient.get<SearchUsersResponse>(ChatConfig.searchUsers, { params });
  return response.data;
}

