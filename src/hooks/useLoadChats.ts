import { useCallback, useRef } from 'react';
import { getChats } from 'services/chat/chats';
import { parseUTCTimestamp } from 'lib/utils/date';
import type { Chat } from 'store/redux/chatSlice';
import { useChat } from './useChat';
import useUser from 'store/user';
import type { ChatItem } from 'navigation/screens/chats/dummy-data';
import { getGroupPermissions } from 'services/chat/groups';

/**
 * Hook to load chat list from API
 * Checks if chats are already loaded to avoid unnecessary API calls
 */
export function useLoadChats() {
  const user = useUser(state => state.user);
  const currentUserId = user?.user_id || user?.id || null;
  const {
    chats,
    chatsList,
    setChats,
    setLoadingChats,
    getPresenceViaWebSocket,
    setGroupPermissions
  } = useChat();
  
  const hasAttemptedLoadRef = useRef(false);

  const loadChats = useCallback(async (forceRefresh?: boolean) => {
    const hasChatsInState = chatsList.length > 0 && chatsList.some(id => !!chats[id]);
    if (!forceRefresh && hasChatsInState) {
      console.log('✅ Chats already in state, skipping API call. Updates will come from socket events.');
      return;
    }

    if (!forceRefresh && hasAttemptedLoadRef.current) {
      console.log('⏳ Chat load already in progress, skipping duplicate call.');
      return;
    }

    hasAttemptedLoadRef.current = true;
    setLoadingChats(true);
    
    try {
      const chatsResponse = await getChats();

      const allChats: ChatItem[] = [];
      const groupMembersMap: Record<string, string[]> = {};
      
      // Process regular chats from API
      if (chatsResponse.success && Array.isArray(chatsResponse.chats)) {
        const convertedChats: ChatItem[] = chatsResponse.chats.map(chat => {
          // Support both legacy (group_id/group_name/group_avatar) and current (chat_id/display_name/display_avatar) shapes
          const groupId = chat.group_id || chat.chat_id;
          const groupName = chat.group_name || chat.display_name || 'Unknown';
          const groupAvatar = chat.group_avatar || chat.display_avatar || '';

          if (!groupId) {
            console.warn('Skipping chat without id', chat);
            return undefined as unknown as ChatItem;
          }

          // Calculate lastMessageTime for sorting
          const lastMessageTime = chat.last_message?.created_at
            ? parseUTCTimestamp(chat.last_message.created_at)
            : (chat.updated_at ? parseUTCTimestamp(chat.updated_at) : Date.now());

          // Format timestamp for display (same format as dummy data)
          const date = new Date(lastMessageTime);
          const now = new Date();
          const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

          let timestamp: string;
          if (diffInHours < 24) {
            // Today - show time in HH:mm format
            timestamp = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
          } else if (diffInHours < 48) {
            // Yesterday
            timestamp = 'Yesterday';
          } else if (diffInHours < 168) {
            // This week - show day name (Mon, Tue, etc.)
            timestamp = date.toLocaleDateString('en-US', { weekday: 'short' });
          } else {
            // Older - show date in DD.MM format
            timestamp = date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit' }).replace(/\//g, '.');
          }

          // Determine if last message is from current user
          const lastMessageSenderId = chat.last_message?.sender_id;
          const isLastMessageFromCurrentUser = currentUserId && lastMessageSenderId === currentUserId;

          // Get status from API response if it's from current user
          // The API provides status for messages sent by the current user
          let lastMessageStatus: 'SENT' | 'DELIVERED' | 'READ' | undefined = undefined;
          if (isLastMessageFromCurrentUser && chat.last_message?.status) {
            // Use status from API response
            lastMessageStatus = chat.last_message.status;
          }

          let lastSenderName: string | undefined = undefined;
            if (isLastMessageFromCurrentUser) {
              lastSenderName = 'You'; 
            } else {
              const senderDisplayName =
                (chat.last_message as any)?.sender_name ||
                chat.last_message?.sender_username ||
                (chat.last_message as any)?.username;
              lastSenderName = senderDisplayName || 'Unknown User';
            }

          const otherUserId = (chat as any).other_user_id;
          const otherUserUsername = (chat as any).other_user_username;
          const otherUserAvatar = (chat as any).other_user_avatar;

          let ownerId: string | undefined = undefined;
          let adminIds: string[] | undefined = undefined;
          let groupMembers: Array<{
            user_id: string;
            username: string;
            userImage?: string;
            is_admin: boolean;
            is_creator: boolean;
            joined_at: string;
          }> | undefined = undefined;

          if (chat.group_type === 'GROUP') {
            ownerId = (chat as any).owner_id;
            adminIds = (chat as any).admin_ids || [];
            groupMembers = (chat as any).members || [];

            // Store member IDs for Redux
            if (Array.isArray(groupMembers) && groupMembers.length > 0) {
              const memberIds = groupMembers.map((member: any) => member.user_id);
              if (memberIds.length > 0) {
                groupMembersMap[groupId] = memberIds;
              }
            }
          }

          const chatItem = {
            id: groupId,
            userId: otherUserId || groupId, 
            name: groupName,
            avatar: groupAvatar,
            lastMessage: chat.last_message?.preview_text ?? chat.last_message?.content ?? '',
            lastSender: lastSenderName, 
            lastMessageSenderId: chat.last_message?.sender_id,
            timestamp,
            lastMessageTime, 
            messageType: chat.last_message?.message_type,
            unreadCount: chat.unread_count || 0,
            isPinned: (chat as any).is_pinned || false, 
            isMuted: (chat as any).is_muted || false, 
            isGroup: chat.group_type !== 'DIRECT',
            status: lastMessageStatus ? lastMessageStatus.toLowerCase() as 'sent' | 'delivered' | 'read' : undefined,
            createdBy: (chat as any).created_by,
            // Store other user info for DIRECT chats
            otherUserId,
            otherUserUsername,
            otherUserAvatar,
            // Store group data for GROUP chats
            ownerId,
            adminIds,
            groupMembers
          } as ChatItem & { 
            otherUserId?: string; 
            otherUserUsername?: string; 
            otherUserAvatar?: string;
            ownerId?: string;
            adminIds?: string[];
            groupMembers?: Array<{
              user_id: string;
              username: string;
              userImage?: string;
              is_admin: boolean;
              is_creator: boolean;
              joined_at: string;
            }>;
          };


          return chatItem;
        }).filter(Boolean) as ChatItem[];
        allChats.push(...convertedChats);
      }

      // Process group payloads returned directly from chats API (new shape)
      const groupPayloads: any[] = [];
      if (chatsResponse && Array.isArray((chatsResponse as any).groups)) {
        groupPayloads.push(...(chatsResponse as any).groups);
      }
      if (chatsResponse && (chatsResponse as any).group) {
        groupPayloads.push((chatsResponse as any).group);
      }

      if (groupPayloads.length > 0) {
        const existingChatIds = new Set(allChats.map(chat => chat.id));

        const convertedGroups: ChatItem[] = groupPayloads
          .filter(group => group && !existingChatIds.has(group.id))
          .map(group => {
            const memberIds = Array.isArray(group.members)
              ? group.members.map((member: any) => member.user_id)
              : [];

            // Store members so we can hydrate Redux chat state
            if (memberIds.length > 0) {
              groupMembersMap[group.id] = memberIds;
            }

            const updatedAt = group.updated_at ? parseUTCTimestamp(group.updated_at) : Date.now();
            const date = new Date(updatedAt);
            const now = new Date();
            const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

            let timestamp: string;
            if (diffInHours < 24) {
              timestamp = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
            } else if (diffInHours < 48) {
              timestamp = 'Yesterday';
            } else if (diffInHours < 168) {
              timestamp = date.toLocaleDateString('en-US', { weekday: 'short' });
            } else {
              timestamp = date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit' }).replace(/\//g, '.');
            }

            return {
              id: group.id,
              userId: memberIds[0] || group.id,
              name: group.name || 'Unnamed Group',
              avatar: group.avatar || '',
              lastMessage: '',
              timestamp,
              lastMessageTime: updatedAt,
              lastMessageSenderId: group.last_message?.sender_id,
              unreadCount: 0,
              isPinned: group.is_pinned || false, 
              isMuted: group.is_muted || false, 
              isGroup: group.type !== 'DIRECT',
              messageType: group.last_message?.message_type,
              lastSender: group.last_message?.sender_username || 'Unknown User', 
              status: group.last_message?.status,
              createdBy: group.created_by 
            };
          });

        allChats.push(...convertedGroups);
      }

      // Sort by last message time (most recent first)
      allChats.sort((a, b) => {
        const timeA = a.lastMessageTime || 0;
        const timeB = b.lastMessageTime || 0;
        return timeB - timeA;
      });

      // Convert to Redux Chat format and store members only for group chats
      const reduxChats = allChats.map(chatItem => {
        const members: string[] | undefined = groupMembersMap[chatItem.id];


        // Determine if last message is from current user
        const lastMessageSenderId = chatItem?.lastMessageSenderId || undefined;
        const isLastMessageFromCurrentUser = currentUserId && lastMessageSenderId === currentUserId;

        // Get status from chatItem if it exists
        let lastMessageStatus: 'SENT' | 'DELIVERED' | 'READ' | undefined = undefined;
        if (isLastMessageFromCurrentUser && chatItem.status) {
          // Convert lowercase status to uppercase
          lastMessageStatus = chatItem.status.toUpperCase() as 'SENT' | 'DELIVERED' | 'READ';
        }

        // Get last message ID from chatItem if available (set during conversion from API)
        // We need to get it from the original API response since ChatItem doesn't have this field
        let lastMessageId: string | undefined = undefined;
        if (chatsResponse.success && Array.isArray(chatsResponse.chats)) {
          const apiChat = chatsResponse.chats.find(c => (c.group_id || c.chat_id) === chatItem.id);
          if (apiChat?.last_message?.id) {
            lastMessageId = apiChat.last_message.id;
          }
        }

        // Get createdBy from original chat data if available
        let createdBy: string | undefined = undefined;
        if (chatsResponse.success && Array.isArray(chatsResponse.chats)) {
          const apiChat = chatsResponse.chats.find(c => (c.group_id || c.chat_id) === chatItem.id);
          // Check if created_by exists in the API response
          if ((apiChat as any)?.created_by) {
            createdBy = (apiChat as any).created_by;
          }
        }
        // Also check group payloads
        if (!createdBy && groupPayloads.length > 0) {
          const group = groupPayloads.find(g => g.id === chatItem.id);
          if (group?.created_by) {
            createdBy = group.created_by;
          }
        }

        let lastSenderForRedux: string | undefined = undefined;
        if (chatItem.isGroup && chatItem.lastSender) {
          lastSenderForRedux = chatItem.lastSender; 
        }

        const extendedChatItem = chatItem as ChatItem & { 
          otherUserId?: string; 
          status?: string;
          otherUserUsername?: string; 
          otherUserAvatar?: string;
          ownerId?: string;
          adminIds?: string[];
          groupMembers?: Array<{
            user_id: string;
            username: string;
            userImage?: string;
            is_admin: boolean;
            is_creator: boolean;
            joined_at: string;
          }>;
        };

        // Get owner_id, admin_ids from API response for GROUP chats (if not already in ChatItem)
        let ownerId: string | undefined = extendedChatItem.ownerId;
        let adminIds: string[] | undefined = extendedChatItem.adminIds;

        // If not in ChatItem, get from API response
        if (!ownerId && chatsResponse.success && Array.isArray(chatsResponse.chats)) {
          const apiChat = chatsResponse.chats.find(c => (c.group_id || c.chat_id) === chatItem.id);
          if (apiChat && apiChat.group_type === 'GROUP') {
            ownerId = (apiChat as any).owner_id;
            adminIds = (apiChat as any).admin_ids || [];
          }
        }

        if (!ownerId && groupPayloads.length > 0) {
          const group = groupPayloads.find(g => g.id === chatItem.id);
          if (group) {
            ownerId = group.owner_id;
            adminIds = group.admin_ids || [];
          }
        }

        let createdAt: number | undefined = undefined;
        let updatedAt: number | undefined = undefined;
        if (chatsResponse.success && Array.isArray(chatsResponse.chats)) {
          const apiChat = chatsResponse.chats.find(c => (c.group_id || c.chat_id) === chatItem.id);
          if (apiChat) {
            createdAt = (apiChat as any).created_at ? parseUTCTimestamp((apiChat as any).created_at) : undefined;
            updatedAt = apiChat.updated_at ? parseUTCTimestamp(apiChat.updated_at) : undefined;
          }
        }

        const chatObj: Chat = {
          id: chatItem.id,
          name: chatItem.name,
          avatar: chatItem.avatar || undefined,
          lastMessage: chatItem.lastMessage,
          lastMessageId: lastMessageId,
          lastMessageTime: chatItem.lastMessageTime,
          lastMessageStatus: lastMessageStatus,
          lastMessageSenderId: lastMessageSenderId,
          lastSender: lastSenderForRedux, 
          messageType: chatItem.messageType,
          unreadCount: chatItem.unreadCount || 0,
          isPinned: chatItem.isPinned || false,
          isMuted: chatItem.isMuted || false,
          isGroup: chatItem.isGroup || false,
          members: members,
          createdBy: createdBy,
          ownerId: ownerId,
          adminIds: adminIds,
          createdAt: createdAt || (chatItem.lastMessageTime || Date.now()),
          updatedAt: updatedAt || (chatItem.lastMessageTime || Date.now()),
          otherUserId: extendedChatItem.otherUserId,
          otherUserUsername: extendedChatItem.otherUserUsername,
          otherUserAvatar: extendedChatItem.otherUserAvatar
        };

        return chatObj;
      });

      setChats(reduxChats);
      
      // Fetch permissions for all group chats
      const groupChats = reduxChats.filter(chat => chat.isGroup);
      if (groupChats.length > 0) {
        // Fetch permissions in parallel for all group chats
        Promise.all(
          groupChats.map(async (chat) => {
            try {
              const response = await getGroupPermissions(chat.id);
              if (response.success && (response.permissions || response.slow_mode)) {
                setGroupPermissions({
                  groupId: chat.id,
                  permissions: response.permissions,
                  slow_mode: response.slow_mode,
                });
              }
            } catch (error) {
              // Silently fail - permissions will be fetched when needed
              console.log(`Failed to fetch permissions for group ${chat.id}:`, error);
            }
          })
        ).catch(() => {
          // Ignore errors - permissions are optional
        });
      }
      
      const directChatUserIds = reduxChats
        .filter(chat => !chat.isGroup && chat.otherUserId)
        .map(chat => chat.otherUserId as string);
      
      if (directChatUserIds.length > 0) {
        getPresenceViaWebSocket(directChatUserIds);
        console.log('📤 Requested presence via WebSocket for', directChatUserIds.length, 'users');
      }
    } catch (error) {
      console.error('❌ Failed to load chats:', error);
    } finally {
      setLoadingChats(false);
      hasAttemptedLoadRef.current = false;
    }
  }, [setChats, setLoadingChats, chatsList.length, chats, currentUserId, getPresenceViaWebSocket, setGroupPermissions]);

  return { loadChats };
}
