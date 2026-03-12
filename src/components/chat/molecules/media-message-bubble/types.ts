export interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  width?: number;
  height?: number;
  duration?: number;
  thumbnailUrl?: string;
  blurhash?: string;
}

export interface Reaction {
  reaction_value: string;
  count: number;
  users: Array<{ user_id: string; username: string; avatar?: string }> | string[];
}

/** Mentioned users from message.mentions; used to highlight @name in caption. */
export type CaptionMention = { user_id: string; name?: string | null; username?: string | null; avatar?: string | null };

export interface MediaMessageBubbleProps {
  mediaItems: MediaItem[];
  caption?: string;
  /** When provided, @name in caption is highlighted with primary color. */
  mentions?: CaptionMention[];
  timestamp: string;
  isSent: boolean;
  isRead?: boolean;
  isEdited?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  uploadProgress?: number;
  reactions?: Reaction[];
  onPress?: (event: any) => void;
  onLongPress?: (event: any) => void;
  onMediaPress?: (mediaItem: MediaItem, index: number) => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelectPress?: () => void;
  isHighlighted?: boolean;
  isGroupChat?: boolean;
  senderAvatar?: string;
  senderName?: string;
  senderId?: string;
  onAvatarPress?: (senderId: string) => void;
  reactionsEnabled?: boolean;
  /** Called when user double-taps (to add heart reaction). */
  onDoubleTap?: () => void;
  /** When true, show a loader overlay over the media (receiver auto-download). */
  isDownloading?: boolean;
  /** Download progress 0-100 when isDownloading; optional (shows 0 if not provided). */
  downloadProgress?: number;
  /** When true, long-press overlay is shown (hides arrow for cleaner look). */
  longPressOverlayVisible?: boolean;
}
