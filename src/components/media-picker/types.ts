export interface MediaItem {
  id: string;
  uri: string;
  mediaType: 'photo' | 'video';
  width?: number;
  height?: number;
  fileName?: string;
  fileSize?: number;
  duration?: number;
  type?: string;
  /** Media ID for re-send from recent files (no re-download) */
  mediaId?: string;
}

export type MediaPickerTab =
  | 'Gallery'
  | 'Files'
  | 'Wallet'
  | 'Contacts'
  | 'Location';

export interface GallerySelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (selectedItems: MediaItem[], caption?: string) => void;
  onSelectFiles?: (selectedItems: MediaItem[], caption?: string) => void;
  maxSelection?: number;
  allowMultiple?: boolean;
  mediaType?: 'photo' | 'video' | 'mixed';
  preSelectedItems?: MediaItem[];
  onCameraCapture?: (uri: string, type: 'photo' | 'video') => void;
  onEditMedia?: (mediaItems: MediaItem[]) => void;
  chatName?: string;
  chatId?: string;
  unreadCount?: number;
  canSendPhotos?: boolean;
  canSendVideos?: boolean;
  canSendFiles?: boolean;
}
