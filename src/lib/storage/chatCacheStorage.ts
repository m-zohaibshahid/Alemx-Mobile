import { MMKV } from 'react-native-mmkv';

const CHAT_CACHE_KEY = 'chat_cache';
const MAX_CHATS = 50;
const MAX_MESSAGES_PER_CHAT = 100;

const storage = new MMKV({ id: 'chat-cache' });

/** Serializable snapshot of chat list for persistence */
export type ChatStored = Record<string, any>;

/** Serializable snapshot of messages for one chat */
export type MessagesForChatStored = {
  messages: Record<string, any>;
  order: string[];
};

export type ChatCacheStored = {
  chats: Record<string, ChatStored>;
  chatsList: string[];
  messages: Record<string, Record<string, any>>;
  messagesOrder: Record<string, string[]>;
  persistedAt: number;
};

function capMessagesForChat(
  messages: Record<string, any>,
  order: string[]
): { messages: Record<string, any>; order: string[] } {
  if (order.length <= MAX_MESSAGES_PER_CHAT) {
    return { messages, order };
  }
  const keptOrder = order.slice(-MAX_MESSAGES_PER_CHAT);
  const keptMessages: Record<string, any> = {};
  keptOrder.forEach((id) => {
    if (messages[id]) keptMessages[id] = messages[id];
  });
  return { messages: keptMessages, order: keptOrder };
}

/**
 * Save chat list and messages to storage (capped).
 * Call with the chat slice state from Redux.
 */
export function saveChatCacheToStorage(state: {
  chats: Record<string, any>;
  chatsList: string[];
  messages: Record<string, Record<string, any>>;
  messagesOrder: Record<string, string[]>;
}): void {
  try {
    const list = (state.chatsList || []).slice(0, MAX_CHATS);
    const chats: Record<string, ChatStored> = {};
    list.forEach((id) => {
      if (state.chats?.[id]) chats[id] = state.chats[id];
    });
    const messages: Record<string, Record<string, any>> = {};
    const messagesOrder: Record<string, string[]> = {};
    list.forEach((chatId) => {
      const order = state.messagesOrder?.[chatId] || [];
      const msgMap = state.messages?.[chatId] || {};
      const capped = capMessagesForChat(msgMap, order);
      messages[chatId] = capped.messages;
      messagesOrder[chatId] = capped.order;
    });
    const payload: ChatCacheStored = {
      chats,
      chatsList: list,
      messages,
      messagesOrder,
      persistedAt: Date.now(),
    };
    storage.set(CHAT_CACHE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('[chatCache] Failed to persist:', e);
  }
}

/**
 * Read persisted chat cache for rehydration.
 * Returns null if missing or invalid.
 */
export function getChatCacheFromStorage(): ChatCacheStored | null {
  try {
    const raw = storage.getString(CHAT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChatCacheStored;
    if (!parsed || typeof parsed.chats !== 'object' || !Array.isArray(parsed.chatsList)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Clear chat cache (e.g. on logout).
 */
export function clearChatCacheStorage(): void {
  try {
    storage.delete(CHAT_CACHE_KEY);
  } catch (e) {
    console.warn('[chatCache] Failed to clear:', e);
  }
}
