import chatClient from './client';
import { ChatConfig } from './config';

export type ProfileContentType = 'media' | 'links' | 'voice' | 'files';

export interface GetProfileContentParams {
  search?: string;
  limit?: number;
  before?: string;
}

export interface ProfileContentResponse<T = unknown> {
  success?: boolean;
  data?: { items?: T[]; [key: string]: unknown };
  items?: T[];
  [key: string]: unknown;
}

const cache = new Map<string, ProfileContentResponse>();

function chatCacheKey(chatId: string, contentType: ProfileContentType): string {
  return `chat:${chatId}:${contentType}`;
}

function groupCacheKey(groupId: string, contentType: ProfileContentType): string {
  return `group:${groupId}:${contentType}`;
}

/**
 * Fetch profile content (media, links, voice, files) for a chat.
 * Result is cached per chatId + contentType; each filter is only requested once.
 */
export async function getProfileContentWithCache<T = unknown>(
  chatId: string,
  contentType: ProfileContentType,
  params: GetProfileContentParams = {}
): Promise<ProfileContentResponse<T>> {
  const key = chatCacheKey(chatId, contentType);
  const cached = cache.get(key);
  if (cached != null) {
    return cached as ProfileContentResponse<T>;
  }

  const endpoint = ChatConfig.getProfileContent
    .replace(':chatId', chatId)
    .replace(':contentType', contentType);

  const { search, limit = 50, before } = params;
  const queryParams: Record<string, string | number> = { limit };
  if (search != null && search.trim() !== '') queryParams.search = search.trim();
  if (before != null && before.trim() !== '') queryParams.before = before.trim();

  const response = await chatClient.get<ProfileContentResponse<T>>(endpoint, {
    params: queryParams,
  });

  const data = response.data ?? (response as any)?.data;
  const result: ProfileContentResponse<T> = typeof data === 'object' ? data : { items: [] };
  cache.set(key, result);
  return result;
}

/**
 * Clear cached profile content for a direct chat (e.g. after new message).
 * Call with no args to clear all cache.
 */
export function clearProfileContentCache(chatId?: string): void {
  if (chatId == null) {
    cache.clear();
    return;
  }
  const prefix = chatCacheKey(chatId, 'media').replace(':media', ':');
  for (const key of Array.from(cache.keys())) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}

/**
 * Fetch profile content (media, links, voice, files) for a group.
 * Result is cached per groupId + contentType; each filter is only requested once.
 */
export async function getProfileContentGroupWithCache<T = unknown>(
  groupId: string,
  contentType: ProfileContentType,
  params: GetProfileContentParams = {}
): Promise<ProfileContentResponse<T>> {
  const key = groupCacheKey(groupId, contentType);
  const cached = cache.get(key);
  if (cached != null) {
    return cached as ProfileContentResponse<T>;
  }

  const endpoint = ChatConfig.getProfileContentGroup
    .replace(':groupId', groupId)
    .replace(':contentType', contentType);

  const { search, limit = 50, before } = params;
  const queryParams: Record<string, string | number> = { limit };
  if (search != null && search.trim() !== '') queryParams.search = search.trim();
  if (before != null && before.trim() !== '') queryParams.before = before.trim();

  const response = await chatClient.get<ProfileContentResponse<T>>(endpoint, {
    params: queryParams,
  });

  const data = response.data ?? (response as any)?.data;
  const result: ProfileContentResponse<T> = typeof data === 'object' ? data : { items: [] };
  cache.set(key, result);
  return result;
}

/**
 * Clear cached profile content for a group (e.g. after clear messages).
 */
export function clearGroupProfileContentCache(groupId?: string): void {
  if (groupId == null) {
    cache.clear();
    return;
  }
  const prefix = groupCacheKey(groupId, 'media').replace(':media', ':');
  for (const key of Array.from(cache.keys())) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}
