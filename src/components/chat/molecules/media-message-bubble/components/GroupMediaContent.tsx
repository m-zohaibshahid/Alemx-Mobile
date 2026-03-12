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

interface GroupMediaContentProps {
  first: MediaItem;
  second: MediaItem;
  third: MediaItem;
  remainingCount: number;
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

export function GroupMediaContent({
  first,
  second,
  third,
  remainingCount,
  getDisplayUri,
  isSent,
  timestampProps,
  isSelectionMode,
  onSelectPress,
  onMediaPress,
  onLongPress,
  onDoubleTap,
  isdownloading,
}: GroupMediaContentProps) {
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
        <MediaItemCell
          item={second}
          displayUri={getDisplayUri(second) || second.url}
          imageStyle={styles.threeMediaSmallImage}
          imageOptions={{
            isImage: second.type === 'image',
            thumbnailUri: second.thumbnailUrl,
            blurhash: second.blurhash,
            useProgressive: !isSent || !!second.thumbnailUrl || !!second.blurhash,
          }}
          playOverlaySize="small"
          containerStyle={[styles.threeMediaSmall, styles.threeMediaSmallTop]}
          isSelectionMode={isSelectionMode}
          onSelectPress={onSelectPress}
          onMediaPress={onMediaPress}
          onLongPress={onLongPress}
          onDoubleTap={onDoubleTap}
          index={1}
          isdownloading={isdownloading}
        />
        <MediaItemCell
          item={third}
          displayUri={getDisplayUri(third) || third.url}
          imageStyle={styles.threeMediaSmallImage}
          imageOptions={{
            isImage: third.type === 'image',
            thumbnailUri: third.thumbnailUrl,
            blurhash: third.blurhash,
            useProgressive: !isSent || !!third.thumbnailUrl || !!third.blurhash,
          }}
          playOverlaySize={remainingCount > 0 ? undefined : 'small'}
          showTimestamp
          timestampProps={timestampProps}
          remainingCount={remainingCount}
          containerStyle={[styles.threeMediaSmall, styles.threeMediaSmallBottom]}
          isSelectionMode={isSelectionMode}
          onSelectPress={onSelectPress}
          onMediaPress={onMediaPress}
          onLongPress={onLongPress}
          onDoubleTap={onDoubleTap}
          index={2}
          isdownloading={isdownloading}
        />
      </View>
    </View>
  );
}
