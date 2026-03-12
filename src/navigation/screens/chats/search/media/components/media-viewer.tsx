import React from 'react';
import { isVideo } from 'lib/utils/is-video';
import type { MediaItem } from './media-grid';
import { ImageMediaViewer } from './image-media-viewer';
import { VideoMediaViewer } from './video-media-viewer';

interface MediaViewerProps {
  visible: boolean;
  media: MediaItem | null;
  onClose: () => void;
  onShowInChat?: () => void;
  onForward?: () => void;
  onForwardOpen?: (media: MediaItem) => void;
  onUploadOpen?: (media: MediaItem) => void;
  onSelect?: (mediaId: string) => void;
  onDelete?: () => void;
  chatName?: string;
  date?: string;
  navigation: any;
}

export function MediaViewer({
  visible,
  media,
  onClose,
  onShowInChat,
  onForward,
  onUploadOpen,
  onForwardOpen,
  onSelect,
  onDelete,
  chatName = 'Marco Bellamy',
  date,
}: MediaViewerProps) {
  const isVideoItem = media ? (media.type === 'video' || isVideo(media.uri)) : false;

  if (isVideoItem) {
    return (
      <VideoMediaViewer
        visible={visible}
        media={media}
        onClose={onClose}
        onForward={() => {
          if (media) {
            onForwardOpen?.(media);
          }
        }}
        // onShowInChat={onShowInChat}
        onDelete={onDelete}
        chatName={chatName}
        date={date}
      />
    );
  }

  return (
    <ImageMediaViewer
      visible={visible}
      media={media}
      onClose={onClose}
      onShowInChat={onShowInChat}
      onForward={() => {
        if (media) {
          onForwardOpen?.(media);
        }
      }}
      onUpload={() => {
        if (media) {
          onUploadOpen?.(media);
        }
      }}
      onSelect={onSelect}
      chatName={chatName}
      date={date}
    />
  );
}
