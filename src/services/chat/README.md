# Chat Service Setup

This directory contains the chat service configuration, API client, and WebSocket service for the Alemx messaging feature.

## Configuration

### Base URLs
- **API Base URL**: `https://almx-messenger-api-267787735503.europe-west1.run.app`
- **WebSocket Base URL**: `ws://almx-messenger-api-267787735503.europe-west1.run.app`

These are configured in `config.ts` and can be imported:
```typescript
import { CHAT_API_BASE_URL, CHAT_WS_BASE_URL, ChatConfig } from 'services/chat';
```

## API Client

The chat API client (`client.ts`) is an Axios instance configured with:
- Base URL for chat API
- Automatic authentication token injection
- Request/response interceptors
- Error handling

### Usage
```typescript
import chatClient from 'services/chat/client';

// Make API calls
const response = await chatClient.get(ChatConfig.getChats);
const messages = await chatClient.get(
  ChatConfig.getMessages.replace(':chatId', chatId)
);
```

## WebSocket Service

The WebSocket service (`websocket.ts`) provides real-time communication following the API specification.

### Connection
- **URL**: `ws://almx-messenger-api-267787735503.europe-west1.run.app/ws?token=<JWT_TOKEN>`
- Authentication via `token` query parameter
- Automatic heartbeat (ping every 30 seconds)
- Auto-reconnect on disconnect

### Client → Server Events

#### Subscribe to Group
```typescript
chatWebSocket.subscribe('group-id');
```

#### Unsubscribe from Group
```typescript
chatWebSocket.unsubscribe('group-id');
```

#### Send Typing Indicator
```typescript
chatWebSocket.sendTyping('group-id', true);  // Start typing
chatWebSocket.sendTyping('group-id', false); // Stop typing
```

#### Send Message
```typescript
// Text message
chatWebSocket.sendMessage('group-id', {
  content: 'Hello, World!',
  messageType: 'TEXT'
});

// Media message
chatWebSocket.sendMessage('group-id', {
  messageType: 'IMAGE',
  mediaIds: ['media-uuid-1', 'media-uuid-2'],
  content: 'Optional caption'
});

// Reply message
chatWebSocket.sendMessage('group-id', {
  content: 'This is a reply',
  messageType: 'TEXT',
  replyTo: 'message-uuid'
});
```

#### Ping (Heartbeat)
```typescript
chatWebSocket.ping(); // Automatically sent every 30 seconds
```

### Server → Client Events

#### Connected
```typescript
chatWebSocket.on('connected', (message) => {
  console.log('Connected:', message.user_id);
  console.log('Auto-subscribed groups:', message.subscribed_groups);
});
```

#### New Message
```typescript
chatWebSocket.on('message', (event) => {
  const message = event.message;
  console.log('New message:', message.content);
  // Add to Redux state
  addMessage(convertToReduxMessage(message));
});
```

#### Message Sent Confirmation
```typescript
chatWebSocket.on('message_sent', (event) => {
  console.log('Message sent:', event.message.id);
  // Update message status in Redux
});
```

#### Reactions
```typescript
chatWebSocket.on('reaction_added', (event) => {
  console.log('Reaction added:', event.reaction_value);
});

chatWebSocket.on('reaction_removed', (event) => {
  console.log('Reaction removed:', event.reaction_value);
});
```

#### Read Receipts
```typescript
chatWebSocket.on('message_read', (event) => {
  console.log('Message read:', event.message_id);
  // Update read status in Redux
});
```

#### Typing Indicator
```typescript
chatWebSocket.on('typing', (event) => {
  console.log(`${event.username} is typing:`, event.is_typing);
  // Update typing status in Redux
});
```

### Complete Example
```typescript
import { chatWebSocket } from 'services/chat';
import { useChat } from 'hooks/useChat';

function ChatScreen({ groupId }: { groupId: string }) {
  const { 
    connectWebSocket, 
    subscribeToGroup,
    addMessage,
    setTypingStatus 
  } = useChat();

  useEffect(() => {
    // Connect WebSocket
    connectWebSocket();

    // Subscribe to group when connected
    const unsubscribeConnected = chatWebSocket.on('connected', () => {
      subscribeToGroup(groupId);
    });

    // Handle new messages
    const unsubscribeMessage = chatWebSocket.on('message', (event) => {
      addMessage(convertToReduxMessage(event.message));
    });

    // Handle typing indicators
    const unsubscribeTyping = chatWebSocket.on('typing', (event) => {
      if (event.group_id === groupId) {
        setTypingStatus({
          chatId: groupId,
          userId: event.user_id,
          userName: event.username,
          isTyping: event.is_typing
        });
      }
    });

    return () => {
      unsubscribeConnected();
      unsubscribeMessage();
      unsubscribeTyping();
      chatWebSocket.unsubscribe(groupId);
    };
  }, [groupId]);

  // Send message
  const handleSendMessage = (content: string) => {
    chatWebSocket.sendMessage(groupId, {
      content,
      messageType: 'TEXT'
    });
  };

  // Send typing indicator
  const handleTyping = (isTyping: boolean) => {
    chatWebSocket.sendTyping(groupId, isTyping);
  };
}
```

### Message Types
- `TEXT` - Text message (content required)
- `IMAGE` - Image message (media_ids required)
- `VIDEO` - Video message (media_ids required)
- `AUDIO` - Audio message (media_ids required)
- `FILE` - File message (media_ids required)
- `STICKER` - Sticker message (media_ids required)

## State Management

Chat state is managed through Redux (`store/redux/chatSlice.ts`). The state includes:
- Chats list
- Messages by chat
- Typing status
- Selected chat
- Loading states
- WebSocket connection status
- Search state

### Using the Chat Hook

The `useChat` hook provides easy access to chat state and actions:

```typescript
import { useChat } from 'hooks/useChat';

function ChatScreen() {
  const {
    chats,
    chatsList,
    getChatMessages,
    addMessage,
    connectWebSocket,
    subscribeToWebSocket
  } = useChat();

  useEffect(() => {
    // Connect WebSocket on mount
    connectWebSocket();
    
    // Subscribe to new messages
    const unsubscribe = subscribeToWebSocket('message', (message) => {
      addMessage(message.data);
    });
    
    return () => {
      unsubscribe();
    };
  }, []);

  // Use chat data
  const messages = getChatMessages(selectedChatId);
}
```

## Next Steps

Once you have the API endpoints, you can:
1. Create service functions in `services/chat/` (e.g., `getChats.ts`, `sendMessage.ts`)
2. Integrate the API calls with the Redux actions
3. Connect WebSocket events to Redux state updates
4. Implement the chat UI components to use the state

