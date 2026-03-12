import React from 'react';
import { View } from 'react-native';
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

interface TwoMediaContentProps {
  items: [MediaItem, MediaItem];
  getDisplayUri: (item: MediaItem) => string | undefined;
  isSent: boolean;
  timestampProps: TimestampProps;
  isSelectionMode?: boolean;
  onSelectPress?: () => void;
  onMediaPress?: (item: MediaItem, index: number) => void;
  onLongPress?: (event: any) => void;
  onDoubleTap?: () => void;
  isdownloading:boolean
}

export function TwoMediaContent({
  items,
  getDisplayUri,
  isSent,
  timestampProps,
  isSelectionMode,
  onSelectPress,
  onMediaPress,
  onLongPress,
  onDoubleTap,
  isdownloading,
}: TwoMediaContentProps) {
  return (
    <View style={styles.twoMediaContainer}>
      {items.map((item, index) => (
        <MediaItemCell
          key={item.id}
          item={item}
          displayUri={getDisplayUri(item) || item.url}
          imageStyle={styles.twoMediaImage}
          imageOptions={{
            isImage: item.type === 'image',
            thumbnailUri: item.thumbnailUrl,
            blurhash: item.blurhash,
            useProgressive: !isSent || !!item.thumbnailUrl || !!item.blurhash,
          }}
          playOverlaySize="medium"
          showTimestamp={index === 1}
          timestampProps={timestampProps}
          containerStyle={[
            styles.twoMediaItem,
            index === 0 ? styles.twoMediaItemLeft : styles.twoMediaItemRight,
          ]}
          isSelectionMode={isSelectionMode}
          onSelectPress={onSelectPress}
          onMediaPress={onMediaPress}
          onLongPress={onLongPress}
          onDoubleTap={onDoubleTap}
          index={index}
          isdownloading={isdownloading}
        />
      ))}
    </View>
  );
}
