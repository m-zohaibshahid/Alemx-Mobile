import React, { useCallback, useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Modal,
  FlatList,
  Image,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import StyledFastImage from 'components/styled/fast-image';
import { COLORS } from 'lib/colors';
import TextSecondary from 'components/typography/text-secondary';
import { isVideo } from 'lib/utils/is-video';
import type { Message } from 'store/redux/chatSlice';
import PlayIcon from 'assets/svgs/voice-play-icon.svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const NUM_COLUMNS = 3;
const GAP = 2;
const ITEM_SIZE = (SCREEN_WIDTH - GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

export interface MediaListItem {
  id: string;
  uri: string;
  type: 'image' | 'video';
  duration?: number;
  thumbnail?: string;
}

/** Build list from messages. Uses url from mediaItems. */
export function extractMediaFromMessages(messages: Message[]): MediaListItem[] {
  const mediaItems: MediaListItem[] = [];
  messages.forEach((msg) => {
    if (msg.mediaItems && Array.isArray(msg.mediaItems)) {
      msg.mediaItems.forEach((item: { id?: string; url?: string; uri?: string; type?: string; duration?: number; thumbnail?: string; thumbnailUrl?: string }, index: number) => {
        let uri = item.url || item.uri || '';
        if (uri && !uri.startsWith('http') && !uri.startsWith('file://') && !uri.startsWith('content://')) {
          uri = '';
        }
        if (uri || item.id) {
          mediaItems.push({
            id: item.id || `${msg.id}-${index}`,
            uri,
            type: (item.type || (uri ? (isVideo(uri) ? 'video' : 'image') : 'image')) as 'image' | 'video',
            duration: item.duration,
            thumbnail: item.thumbnail || item.thumbnailUrl,
          });
        }
      });
    } else if (msg.mediaUrl) {
      let uri = msg.mediaUrl;
      if (uri && !uri.startsWith('http') && !uri.startsWith('file://') && !uri.startsWith('content://')) {
        uri = '';
      }
      if (uri || msg.mediaIds?.[0]) {
        mediaItems.push({
          id: msg.mediaIds?.[0] ?? msg.id,
          uri,
          type: (msg.type === 'video' || (uri ? isVideo(uri) : false)) ? 'video' : 'image',
        });
      }
    }
  });
  return mediaItems;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** Renders one grid cell with item uri. */
function MediaListCellContent({ item }: { item: MediaListItem }) {
  const uri = item.uri?.trim() || '';
  const isVideoItem = item.type === 'video' || (uri ? isVideo(uri) : false);
  if (!uri) return null;
  return (
    <View style={styles.mediaContainer}>
      <StyledFastImage
        source={{
          uri,
          priority: FastImage.priority.normal,
          cache: FastImage.cacheControl.immutable,
        }}
        style={styles.media}
        resizeMode={FastImage.resizeMode.cover}
      />
      {isVideoItem && (
        <View style={styles.playButtonOverlay}>
          <PlayIcon width={32} height={32} color="#FFFFFF" />
        </View>
      )}
      {isVideoItem && item.duration != null && (
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
        </View>
      )}
    </View>
  );
}

/** Renders one slide in the internal modal. */
function MediaListViewerSlide({
  item,
  isPaused,
}: {
  item: { id: string; url: string; type: 'image' | 'video' };
  isPaused: boolean;
}) {
  const uri = item.url?.trim() || '';
  if (!uri) return <View style={styles.mediaViewerSlide} />;
  return (
    <View style={styles.mediaViewerSlide}>
      {item.type === 'video' ? (
        <Video
          source={{ uri }}
          style={styles.mediaViewerMedia}
          resizeMode="contain"
          controls
          paused={isPaused}
          repeat={false}
        />
      ) : (
        <Image
          source={{ uri }}
          style={styles.mediaViewerMedia}
          resizeMode="contain"
        />
      )}
    </View>
  );
}

interface MediaListProps {
  media: MediaListItem[];
  onMediaPress?: (item: MediaListItem, index: number) => void;
  /** When true, pressing an item only calls onMediaPress (no internal viewer). Parent handles ImageView/Video modal. */
  useExternalViewer?: boolean;
  loading?: boolean;
}

export function MediaList({ media, onMediaPress, useExternalViewer, loading }: MediaListProps) {
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);
  const [viewerCurrentIndex, setViewerCurrentIndex] = useState(0);

  const openViewer = useCallback((index: number) => {
    setViewerInitialIndex(index);
    setViewerCurrentIndex(index);
    setViewerVisible(true);
  }, []);

  const handleItemPress = useCallback(
    (item: MediaListItem, index: number) => {
      if (useExternalViewer) {
        onMediaPress?.(item, index);
        return;
      }
      openViewer(index);
      onMediaPress?.(item, index);
    },
    [openViewer, onMediaPress, useExternalViewer]
  );

  const viewerItems = media.map((m) => ({
    id: m.id,
    url: m.uri,
    type: m.type,
  }));

  const renderItem = useCallback(
    ({ item, index }: { item: MediaListItem; index: number }) => {
      const isLastInRow = (index + 1) % NUM_COLUMNS === 0;
      const itemStyle = { width: ITEM_SIZE, height: ITEM_SIZE, marginRight: isLastInRow ? 0 : GAP, marginBottom: GAP };
      return (
        <TouchableOpacity
          style={itemStyle}
          onPress={() => handleItemPress(item, index)}
          activeOpacity={0.8}
        >
          <MediaListCellContent item={item} />
        </TouchableOpacity>
      );
    },
    [handleItemPress]
  );


  if (loading) {
    return (
      <View style={{ marginTop: "30%", justifyContent: 'center', alignItems: 'center', }}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <TextSecondary style={{ fontSize: 14, color: '#FFFFFF66', textAlign: 'center', marginTop: 10 }}>
          Loading media...
        </TextSecondary>
      </View>
    );
  }
  if (media.length === 0) {
    return (
      <View style={{ marginTop: "30%", justifyContent: 'center', alignItems: 'center', }}>
        <TextSecondary className="text-txt-dm-secondary">No media shared yet</TextSecondary>
      </View>
    );
  }

  return (
    <>
      <View style={styles.listWrapper}>
        <FlashList
          data={media}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={NUM_COLUMNS}
          contentContainerStyle={styles.listContent}
        />
      </View>

      {/* Full-screen media viewer when not using external viewer */}
      {!useExternalViewer && (
        <Modal
          visible={viewerVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setViewerVisible(false)}
        >
          <View style={styles.mediaViewerOverlay}>
            <TouchableOpacity
              activeOpacity={1}
              style={styles.mediaViewerCloseButton}
              onPress={() => setViewerVisible(false)}
            >
              <Text style={styles.mediaViewerCloseText}>✕</Text>
            </TouchableOpacity>
            {viewerItems.length > 0 && (
              <FlatList
                data={viewerItems}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                initialScrollIndex={Math.min(viewerInitialIndex, viewerItems.length - 1)}
                getItemLayout={(_: any, index: number) => ({
                  length: SCREEN_WIDTH,
                  offset: SCREEN_WIDTH * index,
                  index,
                })}
                keyExtractor={(item) => item.id}
                onViewableItemsChanged={({ viewableItems }) => {
                  const idx = viewableItems[0]?.index ?? 0;
                  setViewerCurrentIndex(idx);
                }}
                viewabilityConfig={{ viewAreaCoveragePercentThreshold: 80 }}
                renderItem={({ item, index }) => (
                  <MediaListViewerSlide
                    item={item}
                    isPaused={viewerCurrentIndex !== index}
                  />
                )}
              />
            )}
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    marginVertical: "30%",
    justifyContent: 'center',
    alignItems: 'center',
  },
  listWrapper: {
    flex: 1,
    paddingHorizontal: GAP,
    paddingTop: GAP,
  },
  listContent: {
    paddingBottom: 20,
  },
  mediaContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: COLORS.secondaryBg,
    borderWidth: 2,
    borderColor: '#0b0d13',
  },
  mediaPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  media: {
    width: '100%',
    height: '100%',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: 'white',
    fontSize: 10,
  },
  playButtonOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -16 }, { translateY: -16 }],
  },
  mediaViewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  mediaViewerCloseButton: {
    position: 'absolute',
    top: 56,
    right: 20,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaViewerCloseText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '300',
  },
  mediaViewerSlide: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaViewerMedia: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
});
