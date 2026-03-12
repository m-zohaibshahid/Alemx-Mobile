import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import {
  setChats,
  addChat,
  updateChat,
  removeChat,
  setMessages,
  addMessage,
  updateMessage,
  removeMessage,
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
  setGroupPermissions,
  updateGroupPermissions,
  setAutoDeleteSettings,
  updateAutoDeleteSettings,
  type Chat,
  type Message,
  type TypingStatus
} from 'store/redux/chatSlice';
import { 
  chatWebSocket, 
  type WebSocketEventType, 
  type WebSocketMessage,
  type MessageType
} from 'services/chat';

/**
 * Hook for managing chat state and WebSocket connections
 */
export function useChat() {
  const dispatch = useDispatch();
  
  // Selectors
  const chats = useSelector((state: RootState) => state.chat.chats);
  const chatsList = useSelector((state: RootState) => state.chat.chatsList);
  const messages = useSelector((state: RootState) => state.chat.messages);
  const messagesOrder = useSelector((state: RootState) => state.chat.messagesOrder);
  const typingStatus = useSelector((state: RootState) => state.chat.typingStatus);
  const selectedChatId = useSelector((state: RootState) => state.chat.selectedChatId);
  const isLoadingChats = useSelector((state: RootState) => state.chat.isLoadingChats);
  const isLoadingMessages = useSelector((state: RootState) => state.chat.isLoadingMessages);
  const isSendingMessage = useSelector((state: RootState) => state.chat.isSendingMessage);
  const isWebSocketConnected = useSelector((state: RootState) => state.chat.isWebSocketConnected);
  const searchQuery = useSelector((state: RootState) => state.chat.searchQuery);
  const searchResults = useSelector((state: RootState) => state.chat.searchResults);

  // Get messages for a specific chat
  const getChatMessages = useCallback((chatId: string): Message[] => {
    const order = messagesOrder[chatId] || [];
    const chatMessages = messages[chatId] || {};
    return order.map(messageId => chatMessages[messageId]).filter(Boolean);
  }, [messages, messagesOrder]);

  // Get chat by ID
  const getChat = useCallback((chatId: string): Chat | undefined => {
    return chats[chatId];
  }, [chats]);

  // Actions
  const actions = {
    setChats: useCallback((chatsList: Chat[]) => {
      dispatch(setChats(chatsList));
    }, [dispatch]),
    
    addChat: useCallback((chat: Chat) => {
      dispatch(addChat(chat));
    }, [dispatch]),
    
    updateChat: useCallback((chatId: string, updates: Partial<Chat>) => {
      dispatch(updateChat({ id: chatId, ...updates }));
    }, [dispatch]),
    
    removeChat: useCallback((chatId: string) => {
      dispatch(removeChat(chatId));
    }, [dispatch]),
    
    setMessages: useCallback((chatId: string, messagesList: Message[]) => {
      dispatch(setMessages({ chatId, messages: messagesList }));
    }, [dispatch]),
    
    addMessage: useCallback((message: Message) => {
      dispatch(addMessage(message));
    }, [dispatch]),
    
    updateMessage: useCallback((chatId: string, messageId: string, updates: Partial<Message>) => {
      dispatch(updateMessage({ id: messageId, chatId, ...updates }));
    }, [dispatch]),
    
    removeMessage: useCallback((chatId: string, messageId: string) => {
      dispatch(removeMessage({ chatId, messageId }));
    }, [dispatch]),
    
    clearMessagesForChat: useCallback((chatId: string) => {
      dispatch(clearMessagesForChat(chatId));
    }, [dispatch]),
    
    markMessagesAsRead: useCallback((chatId: string, messageIds?: string[]) => {
      dispatch(markMessagesAsRead({ chatId, messageIds }));
    }, [dispatch]),
    
    setTypingStatus: useCallback((status: TypingStatus) => {
      dispatch(setTypingStatus(status));
    }, [dispatch]),
    
    clearTypingStatus: useCallback((chatId: string) => {
      dispatch(clearTypingStatus(chatId));
    }, [dispatch]),
    
    setSelectedChat: useCallback((chatId: string | null) => {
      dispatch(setSelectedChat(chatId));
    }, [dispatch]),
    
    setLoadingChats: useCallback((loading: boolean) => {
      dispatch(setLoadingChats(loading));
    }, [dispatch]),
    
    setLoadingMessages: useCallback((loading: boolean) => {
      dispatch(setLoadingMessages(loading));
    }, [dispatch]),
    
    setSendingMessage: useCallback((sending: boolean) => {
      dispatch(setSendingMessage(sending));
    }, [dispatch]),
    
    setSearchQuery: useCallback((query: string) => {
      dispatch(setSearchQuery(query));
    }, [dispatch]),
    
    setSearchResults: useCallback((results: typeof searchResults) => {
      dispatch(setSearchResults(results));
    }, [dispatch]),
    
    clearSearch: useCallback(() => {
      dispatch(clearSearch());
    }, [dispatch]),

    setGroupPermissions: useCallback((payload: { groupId: string; permissions?: any; slow_mode?: { enabled: boolean; seconds: number } }) => {
      dispatch(setGroupPermissions(payload));
    }, [dispatch]),

    updateGroupPermissions: useCallback((payload: { groupId: string; permissions?: any; slow_mode?: { enabled: boolean; seconds: number } }) => {
      dispatch(updateGroupPermissions(payload));
    }, [dispatch]),

    setAutoDeleteSettings: useCallback((payload: { groupId: string; duration?: string; auto_delete_after?: number }) => {
      dispatch(setAutoDeleteSettings(payload));
    }, [dispatch]),
    updateAutoDeleteSettings: useCallback((payload: { groupId: string; duration?: string; auto_delete_after?: number }) => {
      dispatch(updateAutoDeleteSettings(payload));
    }, [dispatch])
  };

  // WebSocket connection management
  const connectWebSocket = useCallback(async () => {
    try {
      await chatWebSocket.connect();
      dispatch(setWebSocketConnected(true));
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      dispatch(setWebSocketConnected(false));
    }
  }, [dispatch]);

  const disconnectWebSocket = useCallback(() => {
    chatWebSocket.disconnect();
    dispatch(setWebSocketConnected(false));
  }, [dispatch]);

  // Subscribe to WebSocket events
  const subscribeToWebSocket = useCallback((eventType: WebSocketEventType, handler: (message: WebSocketMessage) => void) => {
    return chatWebSocket.on(eventType, handler);
  }, []);

  // WebSocket group management
  const subscribeToGroup = useCallback((groupId: string) => {
    chatWebSocket.subscribe(groupId);
  }, []);

  const unsubscribeFromGroup = useCallback((groupId: string) => {
    chatWebSocket.unsubscribe(groupId);
  }, []);

  // Send typing indicator
  const sendTypingIndicator = useCallback((groupId: string, isTyping: boolean, userInfo?: { username: string; avatar?: string }) => {    
    chatWebSocket.sendTyping(groupId, isTyping, userInfo);
  }, []);

  const getPresenceViaWebSocket = useCallback((userIds: string[]) => {
    chatWebSocket.getPresence(userIds);
  }, []);

  const updatePresenceViaWebSocket = useCallback((status: 'online' | 'offline' | 'away' | 'busy') => {
    chatWebSocket.updatePresence(status);
  }, []);

  // Send message via WebSocket
  const sendMessageViaWebSocket = useCallback(async (
    groupId: string,
    options: {
      content?: string;
      messageType: MessageType;
      mediaIds?: string[];
      replyTo?: string;
    }
  ) => {
    await chatWebSocket.sendMessage(groupId, options);
  }, []);

  // Get subscribed groups
  const getSubscribedGroups = useCallback(() => {
    return chatWebSocket.getSubscribedGroups();
  }, []);

  // Check if subscribed to group
  const isSubscribedToGroup = useCallback((groupId: string) => {
    return chatWebSocket.isSubscribed(groupId);
  }, []);

  return {
    // State
    chats,
    chatsList,
    messages,
    messagesOrder,
    typingStatus,
    selectedChatId,
    isLoadingChats,
    isLoadingMessages,
    isSendingMessage,
    isWebSocketConnected,
    searchQuery,
    searchResults,
    
    // Helpers
    getChatMessages,
    getChat,
    
    // Actions
    ...actions,
    
    // WebSocket
    connectWebSocket,
    disconnectWebSocket,
    subscribeToWebSocket,
    subscribeToGroup,
    unsubscribeFromGroup,
    sendTypingIndicator,
    sendMessageViaWebSocket,
    getPresenceViaWebSocket,
    updatePresenceViaWebSocket,
    getSubscribedGroups,
    isSubscribedToGroup,
    isWebSocketReady: chatWebSocket.isConnected()
  };
}

