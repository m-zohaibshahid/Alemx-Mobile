// Chat Service Exports
export { default as chatClient } from './client';
export { default as chatWebSocket, chatWebSocket as ChatWebSocketService } from './websocket';
export { ChatConfig } from './config';
export type { 
  WebSocketEventType, 
  WebSocketMessage,
  MessageType,
  ConnectedMessage,
  SubscribedMessage,
  UnsubscribedMessage,
  NewMessageEvent,
  MessageSentEvent,
  ReactionAddedEvent,
  ReactionRemovedEvent,
  MessageReadEvent,
  MessageEditedEvent,
  MessageDeletedEvent,
  TypingEvent,
  PongEvent,
  ErrorEvent,
  MessageData
} from './websocket';

// User services
export * from './users';

// Group services
export * from './groups';

// Chat services
export * from './chats';

// Reaction services
export * from './reactions';

// Read receipt services
export * from './read-receipts';

// Media services
export * from './media';

// Presence services
export * from './presence';

