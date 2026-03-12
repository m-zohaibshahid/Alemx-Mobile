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

interface ThreeMediaContentProps {
  first: MediaItem;
  second: MediaItem;
  third: MediaItem;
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

export function ThreeMediaContent({
  first,
  second,
  third,
  getDisplayUri,
  isSent,
  timestampProps,
  isSelectionMode,
  onSelectPress,
  onMediaPress,
  onLongPress,
  onDoubleTap,
  isdownloading,
}: ThreeMediaContentProps) {
  return (
    <View style={styles.threeMediaContainer}>
      <MediaItemCell
        item={first}
        displayUri={getDisplayUri(first) || first.url}
        imageStyle={styles.threeMediaLargeImage}
        imageOptions={{
          isImage: first.type === 'image',
          thumbnailUri: first.thumbnailUrl,
          blurhash: first.blurhash,
          useProgressive: !isSent || !!first.thumbnailUrl || !!first.blurhash,
        }}
        playOverlaySize="large"
        containerStyle={styles.threeMediaLarge}
        isSelectionMode={isSelectionMode}
        onSelectPress={onSelectPress}
        onMediaPress={onMediaPress}
        onLongPress={onLongPress}
        onDoubleTap={onDoubleTap}
        index={0}
        isdownloading={isdownloading}

      />
      <View style={styles.threeMediaSmallColumn}>
        {[second, third].map((item, idx) => (
          <MediaItemCell
            key={item.id}
            item={item}
            displayUri={getDisplayUri(item) || item.url}
            imageStyle={styles.threeMediaSmallImage}
            imageOptions={{
              isImage: item.type === 'image',
              thumbnailUri: item.thumbnailUrl,
              blurhash: item.blurhash,
              useProgressive: !isSent || !!item.thumbnailUrl || !!item.blurhash,
            }}
            playOverlaySize="small"
            showTimestamp={idx === 1}
            timestampProps={timestampProps}
            containerStyle={[
              styles.threeMediaSmall,
              idx === 0 ? styles.threeMediaSmallTop : styles.threeMediaSmallBottom,
            ]}
            isSelectionMode={isSelectionMode}
            onSelectPress={onSelectPress}
            onMediaPress={onMediaPress}
            onLongPress={onLongPress}
            onDoubleTap={onDoubleTap}
            index={idx + 1}
            isdownloading={isdownloading}
          />
        ))}
      </View>
    </View>
  );
}
