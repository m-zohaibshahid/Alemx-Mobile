import { CHAT_WS_URL } from '@env';
import { getAccessToken } from 'lib/utils/user';
import { AppState, type AppStateStatus } from 'react-native';

console.log('CHAT_WS_URL:', CHAT_WS_URL);
// Server → Client Event Types
export type WebSocketEventType = 
  | 'connected'
  | 'subscribed'
  | 'unsubscribed'
  | 'message'
  | 'message_sent'
  | 'reaction_added'
  | 'reaction_removed'
  | 'message_read'
  | 'message_delivered'
  | 'message_delivered_ack'
  | 'message_edited'
  | 'message_deleted'
  | 'message_pinned'
  | 'message_unpinned'
  | 'typing'
  | 'pong'
  | 'presence'
  | 'presence_response'
  | 'presence_update'
  | 'get_presence'
  | 'new_chat'
  | 'chat_history_updated'
  | 'permissions_updated'
  | 'group_info_updated'
  | 'slow_mode_updated'
  | 'reactions_updated'
  | 'admin_promoted'
  | 'admin_demoted'
  | 'member_removed'
  | 'member_added'
  | 'notification'
  | 'new_notification'
  | 'like'
  | 'comment'
  | 'follow'
  | 'follow_request'
  | 'post_like'
  | 'post_comment'
  | 'story_like'
  | 'story_comment'
  | 'mention'
  | 'notification_read'
  | 'error'
  | 'disconnected';

// Message Types
export type MessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE' | 'STICKER' | 'TRANSACTION';

// Server → Client Message Interfaces
export interface ConnectedMessage {
  type: 'connected';
  user_id: string;
  message: string;
  auto_subscribed_count: number;
  subscribed_groups: string[];
}

export interface SubscribedMessage {
  type: 'subscribed';
  group_id: string;
}

export interface UnsubscribedMessage {
  type: 'unsubscribed';
  group_id: string;
}

export interface MessageData {
  id: string;
  chat_group_id: string;
  sender_id: string;
  sender_user_id?: string;
  sender_username?: string;
  sender_avatar?: string;
  content: string;
  encrypted_content?: string | null;
  encryption_metadata?: any | null;
  message_type: MessageType;
  media_ids: string[] | null;
  reply_to: string | null;
  status?: 'SENT' | 'DELIVERED' | 'READ';
  created_at: string;
  updated_at: string;
}

export interface NewMessageEvent {
  type: 'message';
  message: MessageData;
}

export interface MessageSentEvent {
  type: 'message_sent';
  message: MessageData;
}

export interface ReactionAddedEvent {
  type: 'reaction_added';
  message_id: string;
  user_id: string;
  username?: string;
  userImage?: string;
  reaction_value: string;
}

export interface ReactionRemovedEvent {
  type: 'reaction_removed';
  message_id: string;
  user_id: string;
  username?: string;
  userImage?: string;
  reaction_value: string;
}

export interface MessageReadEvent {
  type: 'message_read';
  message_id: string;
  user_id: string;
  username?: string;
  name?: string;
  userImage?: string;
  read_at: string;
  group_id?: string;
}

export interface MessageDeliveredEvent {
  type: 'message_delivered';
  message_id: string;
  group_id: string;
  user_id?: string;
  username?: string;
  userImage?: string;
  delivered_at?: string;
}

export interface MessageDeliveredAckEvent {
  type: 'message_delivered_ack';
  message_id: string;
}

export interface MessageEditedEvent {
  type: 'message_edited';
  message_id: string;
  message: {
    id: string;
    chat_group_id: string;
    sender_id: string;
    content: string;
    message_type: MessageType;
    is_edited: boolean;
    updated_at: string;
  };
}

export interface MessageDeletedEvent {
  type: 'message_deleted';
  message_id: string;
  group_id: string;
}

export interface MessagePinnedEvent {
  type: 'message_pinned';
  message_id: string;
  group_id: string;
  pin_type: 'for_me' | 'for_everyone';
  user_id: string;
  pinned_at: string;
}

export interface MessageUnpinnedEvent {
  type: 'message_unpinned';
  message_id: string;
  group_id: string;
  pin_type: 'for_me' | 'for_everyone';
  user_id: string;
  unpinned_at: string;
}

export interface TypingEvent {
  type: 'typing';
  group_id: string;
  user_id: string;
  username: string;
  name?: string;
  avatar?: string;
  is_typing: boolean;
}

export interface PongEvent {
  type: 'pong';
}

/** Broadcast when chat history visibility is updated for a group */
export interface ChatHistoryUpdatedEvent {
  type: 'chat_history_updated';
  group_id: string;
  chat_history_visible: boolean;
}

/** Broadcast when group permissions are updated */
export interface PermissionsUpdatedEvent {
  type: 'permissions_updated';
  group_id: string;
  permissions: Record<string, boolean>;
  updated_by: string;
}

/** Broadcast when group name, description, or avatar is updated */
export interface GroupInfoUpdatedEvent {
  type: 'group_info_updated';
  v?: number;
  group_id: string;
  name?: string | null;
  description?: string | null;
  avatar?: string | null;
  updated_at?: string;
}

/** Broadcast when group slow mode is updated */
export interface SlowModeUpdatedEvent {
  type: 'slow_mode_updated';
  group_id: string;
  enabled: boolean;
  seconds: number;
  updated_by: string;
}

/** Broadcast when group reactions settings are updated */
export interface ReactionsUpdatedEvent {
  type: 'reactions_updated';
  group_id: string;
  reactions_enabled: boolean;
  reactions_mode: 'ALL' | 'SOME' | 'NONE';
  updated_by: string;
}

export interface AdminPromotedEvent {
  type: 'admin_promoted';
  group_id: string;
  user_id: string;
  promoted_by: string;
}

export interface AdminDemotedEvent {
  type: 'admin_demoted';
  group_id: string;
  user_id: string;
  demoted_by: string;
}

/** Broadcast when a member is removed from the group; remaining members get removed_user_ids */
export interface MemberRemovedEvent {
  type: 'member_removed';
  group_id: string;
  removed_user_ids?: string[];
  removed_by?: string;
  user_id?: string;
}

/** Broadcast when a member is added to the group */
export interface MemberAddedEvent {
  type: 'member_added';
  group_id: string;
  user_id: string;
  added_by?: string;
}

export interface PresenceData {
  user_id: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  last_seen?: string;
  updated_at?: string;
}

export interface PresenceEvent {
  type: 'presence';
  presence: PresenceData[];
}

export interface PresenceResponseEvent {
  type: 'presence_response';
  presence: PresenceData[];
}

export interface GetPresenceEvent {
  type: 'get_presence';
  presence: PresenceData[];
}

/** Server broadcast when a user's presence changes (e.g. after update_presence) */
export interface PresenceUpdateEvent {
  type: 'presence_update';
  user_id: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  last_seen?: string;
  updated_at?: string;
}

export interface GroupMember {
  user_id: string;
  username: string;
  userImage?: string;
  is_admin: boolean;
  is_creator: boolean;
  joined_at: string;
}

export interface GroupData {
  id: string;
  type: 'DIRECT' | 'GROUP' | 'CHANNEL';
  name: string;
  description?: string;
  avatar?: string;
  created_by: string;
  owner_id?: string;
  admin_ids?: string[];
  created_at: string;
  updated_at: string;
  members: GroupMember[];
}

export interface NewChatEvent {
  type: 'new_chat';
  group: GroupData;
}

export interface NotificationEvent {
  type: 'notification' | 'new_notification';
  notification: any;
}

export interface SocialEvent {
  type: 'like' | 'comment' | 'follow' | 'follow_request' | 'post_like' | 'post_comment' | 'story_like' | 'story_comment' | 'mention' | 'notification_read';
  data?: any;
}

export interface ErrorEvent {
  type: 'error';
  message: string;
}

export type WebSocketMessage = 
  | ConnectedMessage
  | SubscribedMessage
  | UnsubscribedMessage
  | NewMessageEvent
  | MessageSentEvent
  | ReactionAddedEvent
  | ReactionRemovedEvent
  | MessageReadEvent
  | MessageDeliveredEvent
  | MessageDeliveredAckEvent
  | MessageEditedEvent
  | MessageDeletedEvent
  | MessagePinnedEvent
  | MessageUnpinnedEvent
  | TypingEvent
  | PongEvent
  | PresenceEvent
  | PresenceResponseEvent
  | PresenceUpdateEvent
  | NewChatEvent
  | ChatHistoryUpdatedEvent
  | PermissionsUpdatedEvent
  | GroupInfoUpdatedEvent
  | SlowModeUpdatedEvent
  | ReactionsUpdatedEvent
  | AdminPromotedEvent
  | AdminDemotedEvent
  | MemberRemovedEvent
  | MemberAddedEvent
  | GetPresenceEvent
  | NotificationEvent
  | SocialEvent
  | ErrorEvent;

// Client → Server Message Interfaces
interface SubscribeMessage {
  type: 'subscribe';
  group_id: string;
}

interface UnsubscribeMessage {
  type: 'unsubscribe';
  group_id: string;
}

interface TypingMessage {
  type: 'typing';
  group_id: string;
  is_typing: boolean;
}

interface SendMessagePayload {
  type: 'send_message';
  group_id: string;
  content?: string;
  message_type: MessageType;
  media_ids?: string[];
  reply_to?: string;
  encrypted_content?: string;
  encryption_metadata?: {
    algorithm: string;
    key_id: string;
    iv: string;
  };
  // Optional transaction fields (used when message_type === 'TRANSACTION')
  transactionId?: string;
  transaction_id?: string;
  amount?: string;
  asset?: string;
  receiverUserId?: string;
  receiver_user_id?: string;
  mentioned_user_ids?: string[];
}

interface PingMessage {
  type: 'ping';
}

interface GetPresenceMessage {
  type: 'get_presence';
  user_ids: string[];
}

interface UpdatePresenceMessage {
  type: 'update_presence';
  status: 'online' | 'offline' | 'away' | 'busy';
}

type ClientMessage = SubscribeMessage | UnsubscribeMessage | TypingMessage | SendMessagePayload | PingMessage | GetPresenceMessage | UpdatePresenceMessage;

type WebSocketEventHandler = (message: WebSocketMessage) => void;

/** Socket connection state for the Connection State Manager lifecycle */
export type SocketConnectionState =
  | 'IDLE'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'HEALTHY'
  | 'UNSTABLE'
  | 'DISCONNECTED'
  | 'RECONNECTING';

/** Exponential backoff delays: 1s → 2s → 4s → 8s → 16s → 30s (max) */
const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 16000, 30000];
const MAX_RECONNECT_DELAY_MS = 30000;

function getReconnectDelayMs(attempt: number): number {
  return attempt < RECONNECT_DELAYS_MS.length
    ? RECONNECT_DELAYS_MS[attempt]
    : MAX_RECONNECT_DELAY_MS;
}

class ChatWebSocketService {
  private ws: WebSocket | null = null;
  private url: string = '';
  private connectionState: SocketConnectionState = 'IDLE';
  private reconnectAttempts: number = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private pongTimeoutTimer: ReturnType<typeof setTimeout> | null = null;
  /** Ping every 25 seconds */
  private heartbeatInterval: number = 25000;
  /** Pong must be received within 10 seconds or connection is marked UNSTABLE and closed */
  private pongTimeoutMs: number = 10000;
  /** When app active, connection health check every 30 seconds */
  private connectionCheckIntervalMs: number = 30000;
  private connectionCheckTimer: ReturnType<typeof setInterval> | null = null;
  private eventHandlers: Map<WebSocketEventType, Set<WebSocketEventHandler>> = new Map();
  private isManualDisconnect: boolean = false;
  private subscribedGroups: Set<string> = new Set();
  private desiredSubscriptions: Set<string> = new Set();
  private appStateSubscription: { remove: () => void } | null = null;
  private connectionPromise: Promise<void> | null = null;
  private connectionResolve: (() => void) | null = null;
  private connectionReject: ((err: Error) => void) | null = null;

  constructor() {
    // Initialize event handler maps for all event types
    const eventTypes: WebSocketEventType[] = [
      'connected',
      'subscribed',
      'unsubscribed',
      'message',
      'message_sent',
      'reaction_added',
      'reaction_removed',
      'message_read',
      'message_delivered',
      'message_delivered_ack',
      'message_edited',
      'message_deleted',
      'message_pinned',
      'message_unpinned',
      'typing',
      'pong',
      'presence',
      'presence_response',
      'presence_update',
      'get_presence',
      'new_chat',
      'chat_history_updated',
      'permissions_updated',
      'group_info_updated',
      'slow_mode_updated',
      'reactions_updated',
      'admin_promoted',
      'admin_demoted',
      'member_removed',
      'member_added',
      'notification',
      'error',
      'disconnected'
    ];
    
    eventTypes.forEach(type => {
      this.eventHandlers.set(type, new Set());
    });

    this.appStateSubscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        this.startConnectionCheck();
        if (!this.isManualDisconnect && this.connectionState !== 'CONNECTING' && this.connectionState !== 'HEALTHY' && this.connectionState !== 'CONNECTED') {
          this.reconnectAttempts = 0;
          console.log('🔄 App became active, reconnecting WebSocket...');
          this.connect();
        }
      } else {
        this.stopConnectionCheck();
      }
    });
  }

  /** Connection health monitoring every 30s: ensure socket active, trigger reconnect when closed, prevent duplicate connections */
  private startConnectionCheck(): void {
    this.stopConnectionCheck();
    this.connectionCheckTimer = setInterval(() => {
      if (this.isManualDisconnect) return;
      if (this.isConnected()) {
        if (this.connectionState === 'CONNECTED' || this.connectionState === 'HEALTHY') {
          this.startHeartbeat();
        }
        return;
      }
      if (this.connectionState === 'CONNECTING' || this.connectionState === 'RECONNECTING') return; // prevent duplicate
      this.reconnectAttempts = 0;
      console.log('🔄 Connection health check: socket closed, reconnecting WebSocket...');
      this.connect();
    }, this.connectionCheckIntervalMs);
  }

  private stopConnectionCheck(): void {
    if (this.connectionCheckTimer) {
      clearInterval(this.connectionCheckTimer);
      this.connectionCheckTimer = null;
    }
  }

  /**
   * Connect to WebSocket server. Returns a Promise that resolves when the socket is open.
   * If already connected, resolves immediately. If connection is in progress, returns the same promise.
   */
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('✅ WebSocket already connected');
      return;
    }

    if (this.connectionState === 'CONNECTING' && this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionState = 'CONNECTING';
    this.isManualDisconnect = false;

    this.connectionPromise = new Promise((resolve, reject) => {
      this.connectionResolve = resolve;
      this.connectionReject = reject;
    });

    try {
      const token = getAccessToken();
      if (!token) {
        const err = new Error('No access token available for WebSocket connection');
        this.connectionReject?.(err);
        this.clearConnectionPromise();
        this.connectionState = 'IDLE';
        throw err;
      }

      // Build WebSocket URL with authentication token
      this.url = `${CHAT_WS_URL}?token=${token}`;
      console.log('🔌 Connecting to WebSocket:', this.url.replace(token, '***'));

      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        this.connectionState = 'CONNECTED';
        this.reconnectAttempts = 0;
        this.connectionResolve?.();
        this.clearConnectionPromise();
        this.startHeartbeat();
        if (AppState.currentState === 'active') {
          this.startConnectionCheck();
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('📨 WebSocket message received:', message.type);
          this.handleServerMessage(message);
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        this.connectionState = 'DISCONNECTED';
        this.connectionReject?.(new Error('WebSocket connection error'));
        this.clearConnectionPromise();
        this.emit('error', {
          type: 'error',
          message: 'WebSocket connection error'
        });
      };

      this.ws.onclose = (event) => {
        console.log('🔌 WebSocket closed:', event.code, event.reason);
        this.connectionState = 'DISCONNECTED';
        if (this.connectionReject) {
          this.connectionReject(new Error(event.reason || 'Connection closed'));
          this.clearConnectionPromise();
        }
        this.stopHeartbeat();
        this.ws = null;

        const handlers = this.eventHandlers.get('disconnected');
        if (handlers) {
          handlers.forEach(handler => {
            try {
              handler({
                type: 'error' as any,
                message: event.reason || 'Connection closed'
              } as ErrorEvent);
            } catch (error) {
              console.error('❌ Error in disconnected handler:', error);
            }
          });
        }

        if (!this.isManualDisconnect) {
          const delayMs = getReconnectDelayMs(this.reconnectAttempts);
          this.reconnectAttempts++;
          console.log(`🔄 Reconnecting in ${delayMs}ms (attempt ${this.reconnectAttempts}, exponential backoff)...`);
          this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            this.connectionState = 'RECONNECTING';
            this.connect();
          }, delayMs);
        }
      };

      return this.connectionPromise;
    } catch (error) {
      this.connectionState = 'IDLE';
      this.clearConnectionPromise();
      console.error('❌ Error creating WebSocket connection:', error);
      this.emit('error', {
        type: 'error',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  private clearConnectionPromise(): void {
    this.connectionPromise = null;
    this.connectionResolve = null;
    this.connectionReject = null;
  }

  /**
   * Handle server messages
   */
  private handleServerMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'connected': {
        const connectedMsg = message as ConnectedMessage;
        this.subscribedGroups = new Set(connectedMsg.subscribed_groups);
        this.emit('connected', connectedMsg);
        this.desiredSubscriptions.forEach(groupId => {
          if (!this.subscribedGroups.has(groupId) && this.ws?.readyState === WebSocket.OPEN) {
            this.send({ type: 'subscribe', group_id: groupId });
          }
        });
        break;
      }
      
      case 'subscribed':
        const subscribedMsg = message as SubscribedMessage;
        this.subscribedGroups.add(subscribedMsg.group_id);
        this.emit('subscribed', subscribedMsg);
        break;
      
      case 'unsubscribed':
        const unsubscribedMsg = message as UnsubscribedMessage;
        this.subscribedGroups.delete(unsubscribedMsg.group_id);
        this.emit('unsubscribed', unsubscribedMsg);
        break;
      
      case 'message':
      case 'message_sent':
      case 'reaction_added':
      case 'reaction_removed':
      case 'message_read':
      case 'message_delivered':
      case 'message_delivered_ack':
      case 'message_edited':
      case 'message_deleted':
      case 'message_pinned':
      case 'message_unpinned':
      case 'typing':
      case 'pong':
        this.clearPongTimeout();
        if (message.type === 'pong' && (this.connectionState === 'CONNECTED' || this.connectionState === 'HEALTHY')) {
          this.connectionState = 'HEALTHY';
        }
      case 'presence':
      case 'presence_response':
      case 'presence_update':
      case 'get_presence':
      case 'new_chat':
      case 'chat_history_updated':
      case 'permissions_updated':
      case 'group_info_updated':
      case 'slow_mode_updated':
      case 'reactions_updated':
      case 'admin_promoted':
      case 'admin_demoted':
      case 'member_removed':
      case 'member_added':
      case 'notification':
      case 'new_notification':
      case 'like':
      case 'comment':
      case 'follow':
      case 'follow_request':
      case 'post_like':
      case 'post_comment':
      case 'story_like':
      case 'story_comment':
      case 'mention':
      case 'notification_read':
      case 'error':
        this.emit(message.type, message);
        break;
      
      default:
        console.warn('⚠️ Unknown WebSocket message type:', (message as any).type);
    }
  }

  /**
   * Start heartbeat: ping at interval; if no pong within pongTimeoutMs, force reconnect
   */
  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.clearPongTimeout();

    this.heartbeatTimer = setInterval(() => {
      if (!this.isConnected()) return;
      this.clearPongTimeout();
      this.ping();
      this.pongTimeoutTimer = setTimeout(() => {
        this.pongTimeoutTimer = null;
        console.warn('⚠️ WebSocket pong timeout – marking UNSTABLE and closing');
        this.connectionState = 'UNSTABLE';
        if (this.ws) {
          this.ws.close(4000, 'pong_timeout');
        }
      }, this.pongTimeoutMs);
    }, this.heartbeatInterval);
  }

  private clearPongTimeout(): void {
    if (this.pongTimeoutTimer) {
      clearTimeout(this.pongTimeoutTimer);
      this.pongTimeoutTimer = null;
    }
  }

  /**
   * Stop heartbeat and pong timeout
   */
  private stopHeartbeat(): void {
    this.clearPongTimeout();
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.isManualDisconnect = true;
    this.stopHeartbeat();
    this.stopConnectionCheck();
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscribedGroups.clear();
    this.desiredSubscriptions.clear();
    this.connectionState = 'IDLE';
    console.log('🔌 WebSocket disconnected');
  }

  /**
   * Reconnect to WebSocket server (e.g. when user pulls to refresh chat list).
   * Closes existing connection if any, then connects again. Preserves desiredSubscriptions.
   */
  reconnect(): void {
    this.isManualDisconnect = true;
    this.stopHeartbeat();
    this.stopConnectionCheck();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscribedGroups.clear();
    this.reconnectAttempts = 0;
    this.connectionState = 'RECONNECTING';
    this.isManualDisconnect = false;
    console.log('🔄 Reconnecting WebSocket...');
    this.connect();
  }

  /**
   * Send message through WebSocket
   */
  private send(message: ClientMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('⚠️ WebSocket is not connected. Cannot send message.');
    }
  }

  /**
   * Subscribe to a group (also added to desiredSubscriptions for re-subscribe on reconnect)
   */
  subscribe(groupId: string): void {
    this.desiredSubscriptions.add(groupId);
    this.send({
      type: 'subscribe',
      group_id: groupId
    });
  }

  /**
   * Unsubscribe from a group
   */
  unsubscribe(groupId: string): void {
    this.desiredSubscriptions.delete(groupId);
    this.send({
      type: 'unsubscribe',
      group_id: groupId
    });
  }

  /**
   * Send typing indicator
   */
  sendTyping(groupId: string, isTyping: boolean, userInfo?: { username: string; avatar?: string }): void {
    this.send({
      type: 'typing',
      group_id: groupId,
      is_typing: isTyping,
      ...(userInfo && {
        username: userInfo.username,
        avatar: userInfo.avatar
      })
    });
  }

  /**
   * Send message via WebSocket. Ensures socket is connected before sending (connects if needed).
   */
  async sendMessage(
    groupId: string,
    options: {
      content?: string;
      messageType: MessageType;
      mediaIds?: string[];
      replyTo?: string;
      mentionedUserIds?: string[];
      encryptedContent?: string;
      encryptionMetadata?: { algorithm: string; key_id: string; iv: string };
      // Transaction-only fields
      transactionId?: string;
      amount?: string;
      asset?: string;
      receiverUserId?: string;
    }
  ): Promise<void> {
    if (!this.isConnected()) {
      await this.connect();
    }
    const payload: SendMessagePayload = {
      type: 'send_message',
      group_id: groupId,
      message_type: options.messageType,
      media_ids: options.mediaIds,
      reply_to: options.replyTo
    };
    if (options.encryptedContent != null && options.encryptionMetadata != null) {
      payload.encrypted_content = options.encryptedContent;
      payload.encryption_metadata = options.encryptionMetadata;
    } else {
      payload.content = options.content;
    }

    if (options.mentionedUserIds != null && options.mentionedUserIds.length > 0) {
      payload.mentioned_user_ids = options.mentionedUserIds;
    }

    // Attach transaction-specific fields when sending TRANSACTION messages
    if (options.messageType === 'TRANSACTION') {
      if (options.transactionId) {
        payload.transactionId = options.transactionId;
        payload.transaction_id = options.transactionId;
      }
      if (options.amount != null) {
        payload.amount = String(options.amount);
      }
      if (options.asset) {
        payload.asset = options.asset;
      }
      if (options.receiverUserId) {
        payload.receiverUserId = options.receiverUserId;
        payload.receiver_user_id = options.receiverUserId;
      }
    }

    this.send(payload);
  }

  /**
   * Send ping (heartbeat)
   */
  ping(): void {
    this.send({
      type: 'ping'
    });
  }

  /**
   * Request presence status for multiple users via WebSocket
   * The server will respond with presence data through the 'presence' event
   */
  getPresence(userIds: string[]): void {
    if (userIds.length === 0) {
      console.warn('⚠️ getPresence called with empty user_ids array');
      return;
    }
    this.send({
      type: 'get_presence',
      user_ids: userIds
    });
  }

  /**
   * Update current user's presence status via WebSocket
   * Automatically broadcasts to all subscribed users
   */
  updatePresence(status: 'online' | 'offline' | 'away' | 'busy'): void {
    this.send({
      type: 'update_presence',
      status
    });
    console.log('📤 Updated presence to:', status);
  }

  /**
   * Subscribe to WebSocket events
   */
  on(eventType: WebSocketEventType, handler: WebSocketEventHandler): () => void {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.add(handler);
      
      // Return unsubscribe function
      return () => {
        handlers.delete(handler);
      };
    }
    
    return () => {};
  }

  /**
   * Unsubscribe from WebSocket events
   */
  off(eventType: WebSocketEventType, handler: WebSocketEventHandler): void {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  /**
   * Emit event to all registered handlers
   */
  private emit(eventType: WebSocketEventType, message: WebSocketMessage): void {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(message);
        } catch (error) {
          console.error(`❌ Error in WebSocket event handler for ${eventType}:`, error);
        }
      });
    }
  }

  /**
   * Get current connection state (Connection State Manager lifecycle)
   */
  getConnectionState(): SocketConnectionState {
    return this.connectionState;
  }

  /**
   * Get raw WebSocket readyState (OPEN, CLOSING, CLOSED, CONNECTING)
   */
  getState(): number | null {
    return this.ws?.readyState ?? null;
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Get list of subscribed groups
   */
  getSubscribedGroups(): string[] {
    return Array.from(this.subscribedGroups);
  }

  /**
   * Check if subscribed to a group
   */
  isSubscribed(groupId: string): boolean {
    return this.subscribedGroups.has(groupId);
  }
}

// Export singleton instance
export const chatWebSocket = new ChatWebSocketService();
export default chatWebSocket;
