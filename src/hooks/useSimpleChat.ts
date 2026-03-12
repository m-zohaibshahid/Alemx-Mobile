import { useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { SimpleChatFlow } from 'services/chat/chat-flow';
import { useChat } from './useChat';
import { chatWebSocket } from 'services/chat';
import type { MessageType, ReactionAddedEvent, ReactionRemovedEvent } from 'services/chat';
import useUser from 'store/user';
import type { GroupedReaction } from 'store/redux/chatSlice';

/**
 * Hook for simple one-on-one chat flow
 */
export function useSimpleChat() {
  const dispatch = useDispatch();
  const { addMessage, setMessages, markMessagesAsRead, getChatMessages, updateMessage, updateChat, getChat } = useChat();
  const user = useUser(state => state.user);
  const currentUserId = user?.user_id || user?.id || null;
  
  const flow = useMemo(() => new SimpleChatFlow(dispatch, currentUserId), [dispatch, currentUserId]);

  /**
   * Get or create a chat with another user
   */
  const getOrCreateChat = useCallback(async (otherUserId: string) => {
    return await flow.getOrCreateChat(otherUserId);
  }, [flow]);

  /**
   * Load messages for a chat
   */
  const loadMessages = useCallback(async (chatId: string, limit: number = 50, before?: string) => {
    return await flow.loadMessages(chatId, limit, before);
  }, [flow]);

  /**
   * Send a message via REST API
   */
  const sendMessage = useCallback(async (
    chatId: string,
    content: string,
    messageType: MessageType = 'TEXT'
  ) => {
    return await flow.sendMessage(chatId, content, messageType);
  }, [flow]);

  /**
   * Send a message via WebSocket
   */
  const sendMessageViaWebSocket = useCallback(async (
    chatId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string
  ) => {
    await flow.sendMessageViaWebSocket(chatId, content, messageType, mediaIds, replyTo);
  }, [flow]);

  /**
   * Mark messages as read
   */
  const markAsRead = useCallback(async (chatId: string, messageIds?: string[]) => {
    return await flow.markAsRead(chatId, messageIds);
  }, [flow]);

  /**
   * Setup WebSocket listeners for a chat
   */
  const setupWebSocketListeners = useCallback((chatId: string) => {
    // Subscribe to new messages
    const unsubscribeMessage = chatWebSocket.on('message', (event) => {
      if (event.type === 'message') {
        const messageChatId = event.message.chat_group_id;
        // Accept messages for this chatId OR if it's a new chat (check by sender)
        if (messageChatId === chatId) {
          const reduxMessage = flow.convertToReduxMessage(event.message);
          // For messages sent by current user, ensure status is set correctly
          // If status is DELIVERED, show delivered tick; if READ, show read tick
          if (reduxMessage.isSent && event.message.status) {
            reduxMessage.status = event.message.status;
            reduxMessage.isRead = event.message.status === 'READ';
          }
          addMessage(reduxMessage);
          console.log('✅ New message received via WebSocket:', reduxMessage.id, 'status:', reduxMessage.status);
        }
      }
    });

    // Subscribe to message sent confirmations
    const unsubscribeMessageSent = chatWebSocket.on('message_sent', (event) => {
      if (event.type === 'message_sent') {
        const messageChatId = event.message.chat_group_id;
        const isFromCurrentUser = currentUserId && (event.message.sender_id === currentUserId || event.message.sender_user_id === currentUserId);
        // Do not add message when from current user - Messages screen replaces optimistic message
        if (isFromCurrentUser) return;
        if (messageChatId === chatId) {
          const reduxMessage = flow.convertToReduxMessage(event.message);
          reduxMessage.chatId = messageChatId;
          if (event.message.status) {
            reduxMessage.status = event.message.status;
            reduxMessage.isRead = event.message.status === 'READ';
          }
          addMessage(reduxMessage);
          console.log('✅ Added message_sent to Redux:', event.message.id, 'chatId:', messageChatId, 'status:', reduxMessage.status);
        }
      }
    });

    // Subscribe to reactions
    const unsubscribeReactionAdded = chatWebSocket.on('reaction_added', (event) => {
      if (event.type === 'reaction_added') {
        const reactionEvent = event as ReactionAddedEvent;
        const reduxMessages = getChatMessages(chatId);
        const message = reduxMessages.find(msg => msg.id === reactionEvent.message_id);
        
        if (message) {
          // Deep clone current reactions to avoid mutating frozen Redux state
          const currentReactions: GroupedReaction[] = (message.reactions || []).map(r => ({
            ...r,
            users: r.users.map(u => ({ ...u }))
          }));
          
          // First, remove any existing reaction from this user (ensuring one reaction per user)
          let filteredReactions = currentReactions.map(reaction => ({
            ...reaction,
            users: reaction.users.filter(u => u.user_id !== reactionEvent.user_id),
            count: 0
          })).map(r => ({ ...r, count: r.users.length }));
          
          // Remove empty reaction groups
          filteredReactions = filteredReactions.filter(r => r.count > 0);
          
          // Find or create reaction group for the new emoji
          const existingGroupIndex = filteredReactions.findIndex(r => r.reaction_value === reactionEvent.reaction_value);
          
          if (existingGroupIndex !== -1) {
            // Add user to existing group (create new array)
            filteredReactions[existingGroupIndex] = {
              ...filteredReactions[existingGroupIndex],
              users: [
                ...filteredReactions[existingGroupIndex].users,
                {
                  user_id: reactionEvent.user_id,
                  username: reactionEvent.username || 'Unknown',
                  avatar: reactionEvent.userImage,
                }
              ],
              count: filteredReactions[existingGroupIndex].users.length + 1
            };
          } else {
            // Create new reaction group
            filteredReactions = [
              ...filteredReactions,
              {
                reaction_value: reactionEvent.reaction_value,
                count: 1,
                users: [{
                  user_id: reactionEvent.user_id,
                  username: reactionEvent.username || 'Unknown',
                  avatar: reactionEvent.userImage,
                }],
              }
            ];
          }
          
          // Update message in Redux
          updateMessage(chatId, message.id, { reactions: filteredReactions });
          console.log('✅ Reaction added via WebSocket:', reactionEvent.reaction_value, 'by', reactionEvent.username);
        }
      }
    });

    const unsubscribeReactionRemoved = chatWebSocket.on('reaction_removed', (event) => {
      if (event.type === 'reaction_removed') {
        const reactionEvent = event as ReactionRemovedEvent;
        const reduxMessages = getChatMessages(chatId);
        const message = reduxMessages.find(msg => msg.id === reactionEvent.message_id);
        
        if (message) {
          // Deep clone current reactions to avoid mutating frozen Redux state
          let filteredReactions: GroupedReaction[] = (message.reactions || []).map(r => ({
            ...r,
            users: r.users.map(u => ({ ...u }))
          }));
          
          // Find the reaction group and remove user
          filteredReactions = filteredReactions.map(r => {
            if (r.reaction_value === reactionEvent.reaction_value) {
              const newUsers = r.users.filter(u => u.user_id !== reactionEvent.user_id);
              return { ...r, users: newUsers, count: newUsers.length };
            }
            return r;
          });
          
          // Remove empty reaction groups
          filteredReactions = filteredReactions.filter(r => r.count > 0);
          
          // Update message in Redux
          updateMessage(chatId, message.id, { reactions: filteredReactions });
          console.log('✅ Reaction removed via WebSocket:', reactionEvent.reaction_value, 'by', reactionEvent.username);
        }
      }
    });

    // Subscribe to read receipts
    const unsubscribeRead = chatWebSocket.on('message_read', (event) => {
      if (event.type === 'message_read') {
        const reduxMessages = getChatMessages(chatId);
        const message = reduxMessages.find(msg => msg.id === event.message_id);
        
        if (message && message.isSent && event.user_id !== currentUserId) {
          markMessagesAsRead(chatId, [event.message_id]);
          
          const chat = getChat(chatId);
          if (chat && chat.lastMessageId === event.message_id) {
            updateChat(chatId, { lastMessageStatus: 'READ' });
          }
        }
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeMessageSent();
      unsubscribeReactionAdded();
      unsubscribeReactionRemoved();
      unsubscribeRead();
    };
  }, [addMessage, markMessagesAsRead, getChatMessages, updateMessage, updateChat, getChat, flow, currentUserId]);

  return {
    getOrCreateChat,
    loadMessages,
    sendMessage,
    sendMessageViaWebSocket,
    markAsRead,
    setupWebSocketListeners,
    flow
  };
}

