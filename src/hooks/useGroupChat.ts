import { useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { GroupChatFlow } from 'services/chat/chat-flow';
import { useChat } from './useChat';
import { chatWebSocket } from 'services/chat';
import type { MessageType, ReactionAddedEvent, ReactionRemovedEvent } from 'services/chat';
import useUser from 'store/user';
import type { GroupedReaction } from 'store/redux/chatSlice';

/**
 * Hook for group chat flow
 */
export function useGroupChat() {
  const dispatch = useDispatch();
  const { addMessage, setChats, setMessages, markMessagesAsRead, getChatMessages, updateMessage, updateChat, getChat } = useChat();
  const user = useUser(state => state.user);
  const currentUserId = user?.user_id || user?.id || null;
  
  const flow = useMemo(() => new GroupChatFlow(dispatch, currentUserId), [dispatch, currentUserId]);

  /**
   * Load all groups
   */
  const loadGroups = useCallback(async () => {
    return await flow.loadGroups();
  }, [flow]);

  /**
   * Create a new group
   */
  const createGroup = useCallback(async (
    name: string,
    memberIds: string[],
    avatar?: string,
    description?: string,
    type: 'DIRECT' | 'GROUP' | 'CHANNEL' = 'GROUP'
  ) => {
    return await flow.createGroup(name, memberIds, avatar, description, type);
  }, [flow]);

  /**
   * Load messages for a group
   * Pass memberCount (chat.members?.length) so conversion doesn't depend on store and reactions/read status are consistent across clients.
   */
  const loadMessages = useCallback(async (groupId: string, limit: number = 50, before?: string, memberCount?: number) => {
    return await flow.loadMessages(groupId, limit, before, memberCount);
  }, [flow]);

  /**
   * Send a message via REST API
   */
  const sendMessage = useCallback(async (
    groupId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string,
    mentionedUserIds?: string[]
  ) => {
    return await flow.sendMessage(groupId, content, messageType, mediaIds, replyTo, mentionedUserIds);
  }, [flow]);

  /**
   * Send a message via WebSocket
   */
  const sendMessageViaWebSocket = useCallback(async (
    groupId: string,
    content: string,
    messageType: MessageType = 'TEXT',
    mediaIds?: string[],
    replyTo?: string,
    mentionedUserIds?: string[]
  ) => {
    await flow.sendMessageViaWebSocket(groupId, content, messageType, mediaIds, replyTo, mentionedUserIds);
  }, [flow]);

  /**
   * Subscribe to group updates
   */
  const subscribeToGroup = useCallback((groupId: string) => {
    flow.subscribeToGroup(groupId);
  }, [flow]);

  /**
   * Unsubscribe from group updates
   */
  const unsubscribeFromGroup = useCallback((groupId: string) => {
    flow.unsubscribeFromGroup(groupId);
  }, [flow]);

  /**
   * Mark messages as read
   */
  const markAsRead = useCallback(async (groupId: string, messageIds?: string[]) => {
    return await flow.markAsRead(groupId, messageIds);
  }, [flow]);

  /**
   * Setup WebSocket listeners for a group
   */
  const setupWebSocketListeners = useCallback((groupId: string) => {
    // Subscribe to new messages
    const unsubscribeMessage = chatWebSocket.on('message', (event) => {
      if (event.type === 'message' && event.message.chat_group_id === groupId) {
        const memberCount = getChat(groupId)?.members?.length;
        const reduxMessage = flow.convertToReduxMessage(event.message, { memberCount });
        // For messages sent by current user, ensure status is set correctly
        if (reduxMessage.isSent && event.message.status) {
          reduxMessage.status = event.message.status;
          reduxMessage.isRead = event.message.status === 'READ';
        }
        addMessage(reduxMessage);
        console.log('✅ New message received via WebSocket (group):', reduxMessage.id, 'status:', reduxMessage.status);
      }
    });

    // Subscribe to message sent confirmations
    const unsubscribeMessageSent = chatWebSocket.on('message_sent', (event) => {
      if (event.type === 'message_sent' && event.message.chat_group_id === groupId) {
        const isFromCurrentUser = currentUserId && (event.message.sender_id === currentUserId || event.message.sender_user_id === currentUserId);
        if (isFromCurrentUser) return; // Messages screen replaces optimistic message
        const memberCount = getChat(groupId)?.members?.length;
        const reduxMessage = flow.convertToReduxMessage(event.message, { memberCount });
        // Ensure status is set correctly from the event
        if (event.message.status) {
          reduxMessage.status = event.message.status;
          reduxMessage.isRead = event.message.status === 'READ';
        }
        addMessage(reduxMessage);
        console.log('✅ Added message_sent to Redux (group):', event.message.id, 'status:', reduxMessage.status);
      }
    });

    // Subscribe to reactions
    const unsubscribeReactionAdded = chatWebSocket.on('reaction_added', (event) => {
      if (event.type === 'reaction_added') {
        const reactionEvent = event as ReactionAddedEvent;
        const reduxMessages = getChatMessages(groupId);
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
                  username: (reactionEvent as any).name || reactionEvent.username || 'Unknown',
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
                  username: (reactionEvent as any).name || reactionEvent.username || 'Unknown',
                  avatar: reactionEvent.userImage,
                }],
              }
            ];
          }
          
          // Update message in Redux
          updateMessage(groupId, message.id, { reactions: filteredReactions });
          console.log('✅ Reaction added via WebSocket:', reactionEvent.reaction_value, 'by', (reactionEvent as any).name);
        }
      }
    });

    const unsubscribeReactionRemoved = chatWebSocket.on('reaction_removed', (event) => {
      if (event.type === 'reaction_removed') {
        const reactionEvent = event as ReactionRemovedEvent;
        const reduxMessages = getChatMessages(groupId);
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
          updateMessage(groupId, message.id, { reactions: filteredReactions });
          console.log('✅ Reaction removed via WebSocket:', reactionEvent.reaction_value, 'by', reactionEvent.username);
        }
      }
    });

    // Subscribe to read receipts
    // Note: message_read events are broadcasted when someone reads a message
    // We only update UI here - the API call to mark as read happens when user opens the screen
    const unsubscribeRead = chatWebSocket.on('message_read', (event) => {
      if (event.type === 'message_read') {
        const reduxMessages = getChatMessages(groupId);
        const message = reduxMessages.find(msg => msg.id === event.message_id);
        
        if (message && message.isSent && event.user_id !== currentUserId) {
          markMessagesAsRead(groupId, [event.message_id]);
          
          const chat = getChat(groupId);
          if (chat && chat.lastMessageId === event.message_id) {
            updateChat(groupId, { lastMessageStatus: 'READ' });
          }
        }
      }
    });

    // Subscribe to typing indicators
    const unsubscribeTyping = chatWebSocket.on('typing', (event) => {
      if (event.type === 'typing' && event.group_id === groupId) {
        // Update typing status
        // You'll need to implement this based on your Redux structure
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeMessageSent();
      unsubscribeReactionAdded();
      unsubscribeReactionRemoved();
      unsubscribeRead();
      unsubscribeTyping();
    };
  }, [addMessage, markMessagesAsRead, getChatMessages, updateMessage, updateChat, getChat, flow, currentUserId]);

  return {
    loadGroups,
    createGroup,
    loadMessages,
    sendMessage,
    sendMessageViaWebSocket,
    subscribeToGroup,
    unsubscribeFromGroup,
    markAsRead,
    setupWebSocketListeners,
    flow
  };
}

