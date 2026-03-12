import React, { useEffect, useRef } from 'react';
import { Image } from 'react-native';
import { styles } from '../styles';
import { MediaItemCell } from './MediaItemCell';
import type { MediaItem } from '../types';

interface TimestampProps {
  timestamp: string;
  isEdited?: boolean;
  isSent: boolean;
  isRead?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  uploadProgress?: number;
}

interface SingleMediaContentProps {
  item: MediaItem;
  getDisplayUri: (item: MediaItem) => string | undefined;
  isSent: boolean;
  timestampProps: TimestampProps;
  isSelectionMode?: boolean;
  onSelectPress?: () => void;
  onMediaPress?: (item: MediaItem, index: number) => void;
  onLongPress?: (event: any) => void;
  onDoubleTap?: () => void;
  isdownloading: boolean;
  /** When set, bubble width matches media; media uses this width and displayHeight. */
  displayWidth?: number;
  displayHeight?: number;
  onDimensionsResolved?: (width: number, height: number) => void;
}

export function SingleMediaContent({
  item,
  getDisplayUri,
  isSent,
  timestampProps,
  isSelectionMode,
  onSelectPress,
  onMediaPress,
  onLongPress,
  onDoubleTap,
  isdownloading,
  displayWidth,
  displayHeight,
  onDimensionsResolved,
}: SingleMediaContentProps) {
  const displayUri = getDisplayUri(item) || item.url;
  const needResolve = onDimensionsResolved != null && (item.width == null || item.height == null);
  const imageDimensionsResolved = useRef(false);

  useEffect(() => {
    imageDimensionsResolved.current = false;
  }, [item.id, displayUri]);

  useEffect(() => {
    if (!needResolve || !displayUri || item.type !== 'image') return;
    if (imageDimensionsResolved.current) return;
    Image.getSize(
      displayUri,
      (width, height) => {
        if (!imageDimensionsResolved.current && onDimensionsResolved) {
          imageDimensionsResolved.current = true;
          onDimensionsResolved(width, height);
        }
      },
      () => {}
    );
  }, [needResolve, displayUri, item.type, onDimensionsResolved]);

  const hasExplicitSize = displayWidth != null && displayHeight != null;
  const containerStyle = hasExplicitSize
    ? [styles.singleMediaContainer, { width: displayWidth, height: displayHeight, aspectRatio: undefined }]
    : styles.singleMediaContainer;
  const imageStyle = hasExplicitSize
    ? [styles.singleMedia, { width: displayWidth, height: displayHeight }]
    : styles.singleMedia;

  return (
    <MediaItemCell
      item={item}
      displayUri={displayUri}
      imageStyle={imageStyle}
      imageOptions={{
        isImage: item.type !== 'video',
        thumbnailUri: item.thumbnailUrl,
        blurhash: item.blurhash,
        useProgressive: !isSent || !!item.thumbnailUrl || !!item.blurhash,
      }}
      playOverlaySize="large"
      showTimestamp
      timestampProps={timestampProps}
      containerStyle={containerStyle}
      isSelectionMode={isSelectionMode}
      onSelectPress={onSelectPress}
      onMediaPress={onMediaPress}
      onLongPress={onLongPress}
      onDoubleTap={onDoubleTap}
      index={0}
      isdownloading={isdownloading}
      onDimensionsResolved={item.type === 'video' && needResolve ? onDimensionsResolved : undefined}
    />
  );
}

