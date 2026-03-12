import React from 'react';
import { View, Image, Text, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { MediaItem } from 'navigation/screens/story-gallary';
import Video from 'react-native-video';

const { width } = Dimensions.get('window');
const SPACING = 2;
const MAX_GRID_WIDTH = width * 0.65;

type Props = {
  media: MediaItem[];
  onMediaPress?: (index: number) => void;
};

const MessagesMediaGrid: React.FC<Props> = ({ media, onMediaPress }) => {
  const mediaCount = media.length;

  const renderMediaItem = (item: MediaItem, index: number) => {
    let itemWidth: number, itemHeight: number;
    let marginRight = SPACING;
    let marginBottom = SPACING;

    switch (mediaCount) {
      case 1:
        itemWidth = MAX_GRID_WIDTH;
        itemHeight = 200;
        marginRight = 0;
        break;

      case 2:
        itemWidth = (MAX_GRID_WIDTH - SPACING) / 2;
        itemHeight = 120;
        marginRight = index === 0 ? SPACING : 0;
        break;

      case 3:
        if (index === 0) {
          // First image takes left side (full height, half width)
          itemWidth = (MAX_GRID_WIDTH - SPACING) / 2;
          itemHeight = 120 * 2 + SPACING; // Height for two rows
          marginRight = SPACING;
        } else {
          // Next two images on right side (stacked vertically)
          itemWidth = (MAX_GRID_WIDTH - SPACING) / 2;
          itemHeight = 120;
          marginRight = 0;
          marginBottom = index === 1 ? SPACING : 0;
        }
        break;

      case 4:
        itemWidth = (MAX_GRID_WIDTH - SPACING) / 2;
        itemHeight = 100;
        marginRight = index % 2 === 0 ? SPACING : 0;
        marginBottom = index < 2 ? SPACING : 0;
        break;

      default: // 5 or more
        itemWidth = (MAX_GRID_WIDTH - SPACING) / 2;
        itemHeight = 100;
        marginRight = index % 2 === 0 ? SPACING : 0;
        marginBottom = index < 2 ? SPACING : 0;

        // Hide items beyond 4
        if (index >= 4) return null;

        // Show overlay on 4th item
        if (index === 3 && mediaCount > 4) {
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.itemContainer,
                styles.fourGridItem,
                {
                  width: itemWidth,
                  height: itemHeight,
                  marginRight,
                  marginBottom,
                }
              ]}
              onPress={() => onMediaPress?.(index)}
              activeOpacity={0.8}
            >
              <Image
                source={{ uri: item.uri }}
                style={styles.image}
                resizeMode="cover"
              />
              <View style={styles.overlay}>
                <Text style={styles.remainingText}>+{mediaCount - 4}</Text>
              </View>
              {item.mediaType === 'video' && renderVideoBadge(item)}
            </TouchableOpacity>
          );
        }
        break;
    }

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.itemContainer,
          mediaCount === 3 && index === 0 ? styles.threeGridFirst : styles.fourGridItem,
          {
            width: itemWidth,
            height: itemHeight,
            marginRight,
            marginBottom,
          }
        ]}
        onPress={() => onMediaPress?.(index)}
        activeOpacity={0.8}
      >
        {item.mediaType === 'video' ? (
          <Video
            source={{ uri: item.uri }}
            style={styles.image}
            paused
            resizeMode="cover"
            poster={item.uri}
            posterResizeMode="cover"
          />
        ) : (
          <Image
            source={{ uri: item.uri }}
            style={styles.image}
            resizeMode="cover"
          />
        )}

        {item.mediaType === 'video' && renderVideoBadge(item)}
      </TouchableOpacity>
    );
  };

  const renderVideoBadge = (item: MediaItem) => (
    <View style={styles.videoBadge}>
      <Text style={styles.videoText}>{formatDuration(item.duration)}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { maxWidth: MAX_GRID_WIDTH }]}>
      <View style={[
        styles.gridWrapper,
        mediaCount === 1 && styles.singleWrapper,
        mediaCount === 2 && styles.doubleWrapper,
        mediaCount === 3 && styles.tripleWrapper,
        mediaCount >= 4 && styles.quadWrapper,
      ]}>
        {media.map((item, index) => renderMediaItem(item, index))}
      </View>
    </View>
  );
};

const formatDuration = (seconds: number = 0) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-end',
    marginVertical: 4,
    marginHorizontal: 8,
  },
  gridWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  singleWrapper: {
    flexDirection: 'row',
  },
  doubleWrapper: {
    flexDirection: 'row',
    width: MAX_GRID_WIDTH,
  },
  tripleWrapper: {
    flexDirection: 'row',
    width: MAX_GRID_WIDTH,
    height: 120 * 2 + SPACING,
  },
  quadWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: MAX_GRID_WIDTH,
    height: 100 * 2 + SPACING,
  },
  itemContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  threeGridFirst: {
    // Special style for first item in 3-grid layout
  },
  fourGridItem: {
    // Style for items in 4-grid layout
  },
  image: {
    width: '100%',
    height: '100%',
  },
  videoBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  videoText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 11,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  remainingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MessagesMediaGrid;