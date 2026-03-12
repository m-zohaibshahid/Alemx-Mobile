import React, { useState, useRef, useMemo, useCallback, memo } from 'react';
import { View, TouchableOpacity, Text, Dimensions, FlatList, ActivityIndicator } from 'react-native';
import FastImage from 'react-native-fast-image';
import StyledFastImage from 'components/styled/fast-image';
import { isVideo } from 'lib/utils/is-video';
import { COLORS } from 'lib/colors';
import Video from 'react-native-video';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const NUM_COLUMNS = 3;
const GAP = 3;
const PADDING = 1;
const ITEM_SIZE = (SCREEN_WIDTH - PADDING * 2 - GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

export interface MediaItem {
  id: string;
  uri: string;
  type: 'image' | 'video';
  duration?: number;
  thumbnail?: string;
  name?: string;
}

interface MediaGridProps {
  media: MediaItem[];
  onMediaPress?: (item: MediaItem, index: number) => void;
  onMediaLongPress?: (item: MediaItem, index: number) => void;
  selectedIds?: string[];
  selectionMode?: boolean;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const MediaGridItem = memo(function MediaGridItem({
  item,
  onPress,
  onLongPress,
  index,
  isSelected,
  selectionMode,
  selectedIds
}: {
  item: MediaItem;
  onPress: () => void;
  onLongPress?: () => void;
  index: number;
  isSelected?: boolean;
  selectionMode?: boolean;
  selectedIds?: string[];
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const lastPressTime = useRef(0);
  const imageLoadedRef = useRef(false);
  const imageUriRef = useRef<string | null>(null);

  const isVideoItem = item.type === 'video' || isVideo(item.uri);
  const imageUrl = isVideoItem && item.thumbnail ? item.thumbnail : item.uri;

  let finalUrl = imageUrl;
  if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('file://') && !imageUrl.startsWith('content://')) {
    const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
    finalUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
  }

  if (imageUriRef.current !== finalUrl) {
    imageUriRef.current = finalUrl;
    imageLoadedRef.current = false;
  }

  const isLastInRow = (index + 1) % NUM_COLUMNS === 0;

  const handleLoadStart = () => {
    if (!imageLoadedRef.current) {
      setIsLoading(true);
      setHasError(false);
    }
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
    imageLoadedRef.current = true;
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const handlePress = () => {
    const now = Date.now();
    if (now - lastPressTime.current < 300) {
      return;
    }
    lastPressTime.current = now;
    if (onPress) {
      onPress();
    }
  };

  return (
    <View style={{
      width: ITEM_SIZE,
      height: ITEM_SIZE,
      marginRight: isLastInRow ? 0 : GAP,
      marginBottom: GAP
    }}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        onLongPress={onLongPress}
        delayPressIn={0}
        delayPressOut={0}
        delayLongPress={500}
        style={{
          width: ITEM_SIZE,
          height: ITEM_SIZE,
        }}>
        <View
          style={{
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            backgroundColor: COLORS.secondaryBg,
          }}>
          {finalUrl ? (
            <>
              {isVideoItem ? (
                <Video
                  source={{ uri: item.uri }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                  repeat={true}
                  muted={true}
                  paused={false}
                  poster={item.thumbnail}
                  onLoadStart={handleLoadStart}
                  onLoad={handleLoadEnd}
                  onError={handleError}
                />
              ) : (
                <StyledFastImage
                  source={{
                    uri: finalUrl,
                    priority: FastImage.priority.normal,
                    cache: FastImage.cacheControl.immutable,
                  }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={FastImage.resizeMode.cover}
                  onLoadStart={handleLoadStart}
                  onLoadEnd={handleLoadEnd}
                  onError={handleError}
                  defaultSource={imageLoadedRef.current ? undefined : undefined}
                />
              )}

              {isLoading && !hasError && (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: COLORS.secondaryBg,
                  }}>
                  <ActivityIndicator size="small" color={COLORS.white} />
                </View>
              )}

              {hasError && (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: COLORS.secondaryBg,
                  }}>
                  <Text
                    style={{
                      color: COLORS.gray50,
                      fontSize: 10,
                      fontFamily: 'Inter',
                      textAlign: 'center',
                    }}>
                    Failed to load
                  </Text>
                </View>
              )}

              {isVideoItem && item.duration !== undefined && !hasError && (
                <View
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    borderRadius: 4,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                  }}>
                  <Text
                    style={{
                      color: 'white',
                      fontSize: 11,
                      fontWeight: '600',
                      fontFamily: 'Inter',
                    }}>
                    {formatDuration(item.duration)}
                  </Text>
                </View>
              )}

              {selectionMode && (
                <View
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: isSelected ? COLORS.primary : 'rgba(255, 255, 255, 0.3)',
                    borderWidth: 2,
                    borderColor: COLORS.white,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  pointerEvents="none">
                  {isSelected && selectedIds && (
                    <Text style={{ color: COLORS.white, fontSize: 12, fontWeight: 'bold' }}>
                      {(selectedIds.indexOf(item.id) + 1).toString()}
                    </Text>
                  )}
                </View>
              )}
            </>
          ) : (
            <View
              style={{
                width: '100%',
                height: '100%',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: COLORS.secondaryBg,
              }}>
              <Text
                style={{
                  color: COLORS.gray50,
                  fontSize: 10,
                  fontFamily: 'Inter',
                  textAlign: 'center',
                }}>
                No media
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}, (prevProps, nextProps) => {
  const prevSelectedIndex = prevProps.selectedIds?.indexOf(prevProps.item.id) ?? -1;
  const nextSelectedIndex = nextProps.selectedIds?.indexOf(nextProps.item.id) ?? -1;

  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.uri === nextProps.item.uri &&
    prevProps.item.type === nextProps.item.type &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.selectionMode === nextProps.selectionMode &&
    prevProps.index === nextProps.index &&
    prevSelectedIndex === nextSelectedIndex
  );
});

export function MediaGrid({ media, onMediaPress, onMediaLongPress, selectedIds = [], selectionMode = false }: MediaGridProps) {
  const processedMedia = useMemo(() => {
    if (!media || media.length === 0) {
      return [];
    }

    const filtered = media.filter((item) => {
      const isVideoItem = item.type === 'video' || isVideo(item.uri);
      if (isVideoItem && item.duration !== undefined) {
        return item.duration < 60;
      }
      return !isVideoItem;
    });

    return filtered;
  }, [media]);

  const keyExtractor = useCallback((item: MediaItem) => item.id, []);

  const renderItem = useCallback(({ item, index }: { item: MediaItem; index: number }) => {
    const isSelected = selectedIds.includes(item.id);
    return (
      <MediaGridItem
        item={item}
        index={index}
        onPress={() => onMediaPress?.(item, index)}
        onLongPress={() => onMediaLongPress?.(item, index)}
        isSelected={isSelected}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
      />
    );
  }, [onMediaPress, onMediaLongPress, selectedIds, selectionMode]);

  if (processedMedia.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 40,
        }}>
        <Text
          style={{
            color: COLORS.gray50,
            fontSize: 16,
            fontFamily: 'Inter',
          }}>
          No media found
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={processedMedia}
      numColumns={NUM_COLUMNS}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      contentContainerStyle={{
        padding: GAP / 2,
      }}
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      initialNumToRender={12}
      maxToRenderPerBatch={12}
      windowSize={5}
    />
  );
}
