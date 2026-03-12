import React, { useCallback, useRef } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Video from 'react-native-video';
import { useDoubleTapToReact } from 'hooks/useDoubleTapToReact';
import { MediaBubbleImage, type MediaBubbleImageOptions } from './MediaBubbleImage';
import { VideoPlayOverlay } from './VideoPlayOverlay';
import { TimestampOverlay } from './TimestampOverlay';
import { RemainingCountOverlay } from './RemainingCountOverlay';
import type { MediaItem } from '../types';
import type { StyleProp, ViewStyle, ImageStyle } from 'react-native';

const isLocalUri = (u: string | undefined) =>
  !!u && (u.startsWith('ph://') || u.startsWith('file://') || u.startsWith('content://'));

export type PlayOverlaySize = 'large' | 'medium' | 'small';

interface TimestampOverlayProps {
  timestamp: string;
  isEdited?: boolean;
  isSent: boolean;
  isRead?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  uploadProgress?: number;
  downloadProgress?: number;
}

interface MediaItemCellProps {
  item: MediaItem;
  displayUri: string | undefined;
  imageStyle: StyleProp<ViewStyle>;
  imageOptions: MediaBubbleImageOptions;
  playOverlaySize?: PlayOverlaySize;
  showTimestamp?: boolean;
  timestampProps?: TimestampOverlayProps;
  remainingCount?: number;
  containerStyle?: StyleProp<ViewStyle> | StyleProp<ViewStyle>[];
  isSelectionMode?: boolean;
  onSelectPress?: () => void;
  onMediaPress?: (item: MediaItem, index: number) => void;
  onLongPress?: (event: any) => void;
  /** When provided, double-tap adds reaction and single tap opens media (after delay). */
  onDoubleTap?: () => void;
  isdownloading: boolean;
  index: number;
  onDimensionsResolved?: (width: number, height: number) => void;
}

export function MediaItemCell({
  item,
  displayUri,
  imageStyle,
  imageOptions,
  playOverlaySize,
  showTimestamp,
  timestampProps,
  remainingCount = 0,
  containerStyle,
  isSelectionMode,
  onSelectPress,
  onMediaPress,
  onLongPress,
  onDoubleTap,
  isdownloading,
  index,
  onDimensionsResolved,
}: MediaItemCellProps) {
  const isVideo = item.type === 'video';
  const dimensionsReported = useRef(false);

  const handleVideoLoad = useCallback(
    (payload: { naturalSize?: { width: number; height: number } }) => {
      if (!onDimensionsResolved || dimensionsReported.current) return;
      const natural = payload?.naturalSize;
      if (natural?.width && natural?.height) {
        dimensionsReported.current = true;
        onDimensionsResolved(natural.width, natural.height);
      }
    },
    [onDimensionsResolved]
  );

  const singleTapOpensMedia = useCallback(
    () => onMediaPress?.(item, index),
    [onMediaPress, item, index]
  );

  const { onPress: wrappedOnPress, onLongPress: wrappedOnLongPress } = useDoubleTapToReact(
    onDoubleTap != null ? singleTapOpensMedia : undefined,
    onLongPress,
    onDoubleTap
  );

  const handlePress = isSelectionMode && onSelectPress
    ? onSelectPress
    : onDoubleTap != null
      ? wrappedOnPress
      : () => onMediaPress?.(item, index);
  const handleLongPress = onDoubleTap != null ? wrappedOnLongPress : onLongPress;


  const effectiveUri = displayUri ?? item.url;
  const showLocalVideoFrame = isVideo && effectiveUri && isLocalUri(effectiveUri);
  const needVideoDimensions = isVideo && onDimensionsResolved != null;
  const videoUri = needVideoDimensions ? (effectiveUri || item.url) : effectiveUri;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={containerStyle}
    >
      {needVideoDimensions && videoUri ? (
        <View style={imageStyle as any}>
          <Video
            source={{ uri: videoUri }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            resizeMode="cover"
            paused
            muted
            repeat={false}
            onLoad={handleVideoLoad}
          />
        </View>
      ) : showLocalVideoFrame ? (
        <View style={imageStyle as any}>
          <Video
            source={{ uri: effectiveUri }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            resizeMode="cover"
            paused
            muted
            repeat={false}
            onLoad={handleVideoLoad}
          />
        </View>
      ) : (
        <MediaBubbleImage
          uri={displayUri}
          style={imageStyle as StyleProp<ImageStyle>}
          resizeMode="cover"
          options={imageOptions}
        />
      )}
      {isVideo && playOverlaySize && (
        <VideoPlayOverlay size={playOverlaySize} duration={item.duration} />
      )}
      {remainingCount > 0 && (
        <RemainingCountOverlay count={remainingCount} />
      )}
      {showTimestamp && timestampProps && (
        <TimestampOverlay {...timestampProps}  isdownaloading={isdownloading}/>
      )}
    </TouchableOpacity>
  );
}
