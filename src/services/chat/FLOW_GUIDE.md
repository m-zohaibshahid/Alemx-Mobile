# Chat Flow Implementation Guide

This guide explains how to implement simple chat and group chat flows with automatic user sync.

## User Sync (Required First Step)

Before any chat functionality, users must be synced with the chat API. This happens automatically when the app loads.

### Automatic Sync

The sync is integrated into `RootContainer` and runs automatically when:
- User is logged in
- User enters the app

```typescript
// In navigation/container/index.tsx
import { useChatSync } from 'hooks/useChatSync';

function RootContainer() {
  // Sync happens automatically
  const { isSyncing, isSynced, syncError } = useChatSync();
  
  // Use isSynced to conditionally render chat features
}
```

### Manual Sync

You can also manually trigger sync:

```typescript
import { useChatSync } from 'hooks/useChatSync';

function MyComponent() {
  const { sync, isSyncing, isSynced } = useChatSync();
  
  const handleSync = async () => {
    await sync();
  };
}
```

## Chat cache (instant open)

Chats and messages are persisted locally (MMKV) so that when the user opens the app and navigates to a chat from the list, the last loaded messages are shown **immediately** without a loader. Data is refreshed in the background from the API. This matches a WhatsApp-like UX: no loading spinner when opening a conversation that was previously opened.

- **Persistence:** The Redux chat slice (chat list and messages per chat) is written to storage via middleware when chats or messages change. Caps apply (e.g. last 50 chats, last 100 messages per chat).
- **Rehydration:** On app start, after the user is synced with the chat API, the app reads the persisted cache and dispatches it into Redux. The chat list and any previously opened conversation’s messages are then available before the first API call.
- **Behaviour:** When the user opens a chat, the Messages screen sees cached messages in Redux and does not show the loading state; it may still fetch the latest messages in the background and merge them.

## Simple Chat Flow (One-on-One)

Use `useSimpleChat` hook for one-on-one conversations.

### Basic Usage

```typescript
import { useSimpleChat } from 'hooks/useSimpleChat';
import { useEffect } from 'react';

function ChatScreen({ otherUserId }: { otherUserId: string }) {
  const {
    getOrCreateChat,
    loadMessages,
    sendMessage,
    sendMessageViaWebSocket,
    markAsRead,
    setupWebSocketListeners
  } = useSimpleChat();
  
  const [chatId, setChatId] = useState<string | null>(null);
  
  useEffect(() => {
    // Get or create chat
    getOrCreateChat(otherUserId).then(chat => {
      setChatId(chat.id);
      
      // Load messages
      loadMessages(chat.id);
      
      // Setup WebSocket listeners
      const cleanup = setupWebSocketListeners(chat.id);
      
      return cleanup;
    });
  }, [otherUserId]);
  
  // Send message
  const handleSend = async (content: string) => {
    if (chatId) {
      // Option 1: Via REST API
      await sendMessage(chatId, content);
      
      // Option 2: Via WebSocket (faster)
      sendMessageViaWebSocket(chatId, content);
    }
  };
  
  // Mark as read
  const handleMarkAsRead = async () => {
    if (chatId) {
      await markAsRead(chatId);
    }
  };
}
```

## Group Chat Flow

Use `useGroupChat` hook for group conversations.

### Basic Usage

```typescript
import { useGroupChat } from 'hooks/useGroupChat';
import { useEffect } from 'react';

function GroupChatScreen({ groupId }: { groupId: string }) {
  const {
    loadGroups,
    createGroup,
    loadMessages,
    sendMessage,
    sendMessageViaWebSocket,
    subscribeToGroup,
    unsubscribeFromGroup,
    markAsRead,
    setupWebSocketListeners
  } = useGroupChat();
  
  useEffect(() => {
    // Load messages
    loadMessages(groupId);
    
    // Subscribe to group updates
    subscribeToGroup(groupId);
    
    // Setup WebSocket listeners
    const cleanup = setupWebSocketListeners(groupId);
    
    return () => {
      cleanup();
      unsubscribeFromGroup(groupId);
    };
  }, [groupId]);
  
  // Create new group
  const handleCreateGroup = async (
    name: string,
    memberIds: string[]
  ) => {
    const group = await createGroup(name, memberIds);
    // Navigate to group chat
  };
  
  // Send message
  const handleSend = async (content: string) => {
    // Option 1: Via REST API
    await sendMessage(groupId, content);
    
    // Option 2: Via WebSocket
    sendMessageViaWebSocket(groupId, content);
  };
  
  // Send media message
  const handleSendMedia = async (mediaIds: string[], caption?: string) => {
    await sendMessage(groupId, caption || '', 'IMAGE', mediaIds);
  };
  
  // Send reply
  const handleReply = async (content: string, replyToMessageId: string) => {
    await sendMessage(groupId, content, 'TEXT', undefined, replyToMessageId);
  };
}
```

## Complete Example: Chat List Screen

```typescript
import { useEffect } from 'react';
import { useChat } from 'hooks/useChat';
import { useGroupChat } from 'hooks/useGroupChat';
import { useChatSync } from 'hooks/useChatSync';
import { getChats } from 'services/chat/chats';

function ChatsScreen() {
  const { isSynced } = useChatSync();
  const { chats, chatsList, setChats, setLoadingChats } = useChat();
  const { loadGroups } = useGroupChat();
  
  useEffect(() => {
    if (!isSynced) {
      // Wait for sync to complete
      return;
    }
    
    loadChats();
  }, [isSynced]);
  
  const loadChats = async () => {
    setLoadingChats(true);
    try {
      // Load all chats (includes both simple and group chats)
      const allChats = await getChats();
      setChats(allChats);
      
      // Also load groups separately if needed
      const groups = await loadGroups();
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setLoadingChats(false);
    }
  };
  
  // Render chat list...
}
```

## WebSocket Event Handling

Both hooks automatically handle WebSocket events:
- New messages
- Message sent confirmations
- Read receipts
- Typing indicators (group chat)
- Reactions (group chat)

The events are automatically converted to Redux format and added to your state.

## Important Notes

1. **Sync First**: Always ensure `isSynced` is true before using chat features
2. **WebSocket Connection**: WebSocket connects automatically after sync
3. **Message Types**: Use 'TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'FILE', or 'STICKER'
4. **REST vs WebSocket**: 
   - REST API: More reliable, use for initial message send
   - WebSocket: Faster, use for real-time updates
5. **Cleanup**: Always cleanup WebSocket listeners when component unmounts

