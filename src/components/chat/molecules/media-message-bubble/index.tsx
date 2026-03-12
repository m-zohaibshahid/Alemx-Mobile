import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, TouchableOpacity, Animated, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { useDoubleTapToReact } from 'hooks/useDoubleTapToReact';
import TextPrimary from 'components/typography/text-primary';
import type { MediaMessageBubbleProps, MediaItem } from './types';
import { styles, MAX_BUBBLE_WIDTH, MAX_SINGLE_MEDIA_HEIGHT } from './styles';

const MIN_MEDIA_WIDTH = 250;

function getSingleMediaDisplaySize(item: MediaItem): { width: number; height: number } {
  const w = item.width;
  const h = item.height;
  if (w != null && h != null && w > 0 && h > 0) {
    const scale = Math.min(
      MAX_BUBBLE_WIDTH / w,
      MAX_SINGLE_MEDIA_HEIGHT / h,
      1
    );
    let width = Math.max(MIN_MEDIA_WIDTH, Math.round(w * scale));
    let height = Math.round(width * (h / w));
    if (height > MAX_SINGLE_MEDIA_HEIGHT) {
      height = MAX_SINGLE_MEDIA_HEIGHT;
      width = Math.round(height * (w / h));
    }
    return { width: width > MIN_MEDIA_WIDTH ? width : MIN_MEDIA_WIDTH, height };
  }
  return { width: MAX_BUBBLE_WIDTH, height: 244 };
}
import { MediaBubbleHighlight } from './components/MediaBubbleHighlight';
import { SelectionCheckbox } from './components/SelectionCheckbox';
import { MediaBubbleAvatar } from './components/MediaBubbleAvatar';
import { MediaBubbleCaption } from './components/MediaBubbleCaption';
import { ReactionGroup } from './components/ReactionGroup';
import { SingleMediaContent } from './components/SingleMediaContent';
import { TwoMediaContent } from './components/TwoMediaContent';
import { ThreeMediaContent } from './components/ThreeMediaContent';
import { GroupMediaContent } from './components/GroupMediaContent';
import SentArrow from 'assets/images/sent-arrow.png';
import ReceivedArrow from 'assets/images/receive-arrow.png';

export type { MediaItem, MediaMessageBubbleProps } from './types';

export function MediaMessageBubble({
  mediaItems,
  caption,
  timestamp,
  isSent,
  isRead = false,
  isEdited = false,
  status,
  uploadProgress,
  reactions = [],
  onPress,
  onLongPress,
  onMediaPress,
  isSelectionMode = false,
  isSelected = false,
  onSelectPress,
  isHighlighted = false,
  isGroupChat = false,
  senderAvatar,
  senderName,
  senderId,
  onAvatarPress,
  reactionsEnabled = true,
  onDoubleTap,
  isDownloading = false,
  downloadProgress,
  longPressOverlayVisible = false,
  mentions,
}: MediaMessageBubbleProps) {
  const highlightAnim = useRef(new Animated.Value(0)).current;
  const mediaCount = mediaItems.length;
  const [generatedThumbnails, setGeneratedThumbnails] = useState<Record<string, string>>({});
  const [resolvedDimensions, setResolvedDimensions] = useState<{ width: number; height: number } | null>(null);

  const { onPress: wrappedOnPress, onLongPress: wrappedOnLongPress } = useDoubleTapToReact(
    onPress,
    onLongPress,
    onDoubleTap ?? undefined
  );

  const getDisplayUri = useCallback(
    (item: MediaItem): string | undefined => {
      if (item.thumbnailUrl) return item.thumbnailUrl;
      if (item.type === 'video' && generatedThumbnails[item.id]) return generatedThumbnails[item.id];
      if (item.type === 'video' && item.url && generatedThumbnails[item.url]) return generatedThumbnails[item.url];
      return item.url || undefined;
    },
    [generatedThumbnails]
  );

  const singleMediaItem = mediaCount === 1 ? mediaItems[0] : null;
  const hasItemDimensions = singleMediaItem && singleMediaItem.width != null && singleMediaItem.height != null && singleMediaItem.width > 0 && singleMediaItem.height > 0;
  const effectiveDimensions = hasItemDimensions
    ? { width: singleMediaItem!.width!, height: singleMediaItem!.height! }
    : resolvedDimensions;
  const singleMediaSize = mediaCount === 1
    ? getSingleMediaDisplaySize({ ...mediaItems[0], ...(effectiveDimensions || {}) })
    : null;
  const needToResolveDimensions = mediaCount === 1 && !hasItemDimensions && !resolvedDimensions;
  const handleDimensionsResolved = useCallback((width: number, height: number) => {
    setResolvedDimensions(prev => (prev ? prev : { width, height }));
  }, []);

  useEffect(() => {
    setResolvedDimensions(null);
  }, [singleMediaItem?.id, singleMediaItem?.url]);

  useEffect(() => {
    if (isHighlighted) {
      Animated.sequence([
        Animated.timing(highlightAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(highlightAnim, {
          toValue: 0,
          duration: 1700,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      highlightAnim.setValue(0);
    }
  }, [isHighlighted, highlightAnim]);

  const timestampProps = {
    timestamp,
    isEdited,
    isSent,
    isRead,
    status,
    uploadProgress,
    downloadProgress,
  };

  const renderMedia = () => {
    if (mediaCount === 1) {
      return (
        <SingleMediaContent
          item={mediaItems[0]}
          getDisplayUri={getDisplayUri}
          isSent={isSent}
          timestampProps={timestampProps}
          isSelectionMode={isSelectionMode}
          onSelectPress={onSelectPress}
          onMediaPress={onMediaPress}
          onLongPress={onLongPress}
          onDoubleTap={onDoubleTap}
          isdownloading={isDownloading}
          displayWidth={singleMediaSize?.width}
          displayHeight={singleMediaSize?.height}
          onDimensionsResolved={needToResolveDimensions ? handleDimensionsResolved : undefined}
        />
      );
    }
    if (mediaCount === 2) {
      return (
        <TwoMediaContent
          items={[mediaItems[0], mediaItems[1]]}
          getDisplayUri={getDisplayUri}
          isSent={isSent}
          timestampProps={timestampProps}
          isSelectionMode={isSelectionMode}
          onSelectPress={onSelectPress}
          onMediaPress={onMediaPress}
          onLongPress={onLongPress}
          onDoubleTap={onDoubleTap}
          isdownloading={isDownloading}
        />
      );
    }
    if (mediaCount === 3) {
      return (
        <ThreeMediaContent
          first={mediaItems[0]}
          second={mediaItems[1]}
          third={mediaItems[2]}
          getDisplayUri={getDisplayUri}
          isSent={isSent}
          timestampProps={timestampProps}
          isSelectionMode={isSelectionMode}
          onSelectPress={onSelectPress}
          onMediaPress={onMediaPress}
          onLongPress={onLongPress}
          onDoubleTap={onDoubleTap}
          isdownloading={isDownloading}

        />
      );
    }
    const [first, second, third] = mediaItems;
    return (
      <GroupMediaContent
        first={first}
        second={second}
        third={third}
        remainingCount={mediaCount - 3}
        getDisplayUri={getDisplayUri}
        isSent={isSent}
        timestampProps={timestampProps}
        isSelectionMode={isSelectionMode}
        onSelectPress={onSelectPress}
        onMediaPress={onMediaPress}
        onLongPress={onLongPress}
        onDoubleTap={onDoubleTap}
        isdownloading={isDownloading}
      />
    );
  };

  return (
    <View
      style={[
        styles.container,
        isSent ? styles.sentContainer : styles.receivedContainer,
      ]}
    >
      <MediaBubbleHighlight visible={isHighlighted} opacityAnim={highlightAnim} />

      {isSelectionMode && !isSent && (
        <SelectionCheckbox
          isSelected={isSelected}
          onPress={onSelectPress ?? (() => { })}
          alignRight={false}
        />
      )}

      {isGroupChat && !isSent && (
        <MediaBubbleAvatar
          senderAvatar={senderAvatar}
          senderName={senderName}
          senderId={senderId}
          onAvatarPress={onAvatarPress}
        />
      )}

      <View
        style={[
          styles.bubbleWrapper,
          singleMediaSize && { width: singleMediaSize.width },
        ]}
      >
        {isSent && !longPressOverlayVisible && (
          <Image source={SentArrow} style={styles.sentArrow} />
        )}
        {!isSent && !isGroupChat && !isSelectionMode && !longPressOverlayVisible && (
          <Image source={ReceivedArrow} style={styles.receivedArrow} />
        )}
        <TouchableOpacity
          onPress={isSelectionMode && onSelectPress ? onSelectPress : wrappedOnPress}
          onLongPress={isSelectionMode ? undefined : wrappedOnLongPress}
          activeOpacity={0.9}
          style={[styles.bubble, isSent ? styles.sentBubble : styles.receivedBubble]}
        >
          {isGroupChat && !isSent && senderName && (
            <TextPrimary style={styles.senderName}>{senderName}</TextPrimary>
          )}

          <View style={[isDownloading && mediaMessageBubbleStyles.mediaWrapper]}>
            {renderMedia()}
          </View>

          <MediaBubbleCaption caption={caption ?? ''} mentions={mentions} />
        </TouchableOpacity>

        {reactionsEnabled && reactions.length > 0 && (
          <View style={styles.reactionsContainer}>
            {reactions.map((reaction) => (
              <ReactionGroup
                key={reaction.reaction_value}
                emoji={reaction.reaction_value}
                users={reaction.users}
                count={reaction.count}
              />
            ))}
          </View>
        )}
      </View>

      {isSelectionMode && isSent && (
        <SelectionCheckbox
          isSelected={isSelected}
          onPress={onSelectPress ?? (() => { })}
          alignRight
        />
      )}
    </View>
  );
}

const mediaMessageBubbleStyles = StyleSheet.create({
  mediaWrapper: {
    position: 'relative',
  },
});
