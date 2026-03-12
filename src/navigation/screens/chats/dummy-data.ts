export interface LinkItem {
  title: string;
  url: string | undefined;
}

export interface ChatItem {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  lastMessageTime?: number; // For sorting
  unreadCount?: number;
  isPinned?: boolean;
  isMuted?: boolean;
  isGroup?: boolean;
  lastSender?: string;
  status?: 'delivered' | 'read' | 'sent';
  media?: string[];
  links?: LinkItem[];
  voiceMessages?: string[];
  files?: string[];
  voiceUrl?: string;
  duration?: string;
  messages?: string;
  lastSeen?: string;
  isTyping?: boolean;
  typingUserName?: string;
  isPriority?: boolean;
}



