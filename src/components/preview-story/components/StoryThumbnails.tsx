import React, { memo, useCallback, useMemo } from 'react';
import { View, TouchableOpacity, Animated, PanResponder, ScrollView } from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import DeleteIcon from 'assets/svgs/delete-white-icon.svg';
import type { StoriesContentData } from 'navigation/screens/add-story';

interface StoryThumbnailsProps {
  stories: any;
  currentStoryIndex: number;
  selectedThumbnailIndex: number | null;
  onThumbnailPress: (index: number) => void;
  onDeletePress: () => void;
  showDeleteFilesModal: boolean;
  onShowDeleteModal: () => void;
}

const StoryThumbnails = memo<StoryThumbnailsProps>(({
  stories,
  currentStoryIndex,
  selectedThumbnailIndex,
  onThumbnailPress,
  onDeletePress,
  showDeleteFilesModal,
  onShowDeleteModal
}) => {
  const renderItem = useCallback((item: StoriesContentData, index: number) => {
    if (!item || !item.content || !item.content.uri) return null;

    const pan = new Animated.ValueXY();

    const panResponder = PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          Animated.event([null, { dy: pan.y }], { useNativeDriver: false })(
            _,
            gesture
          );
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -50) {
          onDeletePress();
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false
          }).start();
        }
      }
    });

    const hasVideoExtension =
      item.content.uri?.toLowerCase().endsWith('.mp4') ||
      item.content.uri?.toLowerCase().endsWith('.mov') ||
      item.content.uri?.toLowerCase().endsWith('.avi') ||
      item.content.uri?.toLowerCase().endsWith('.m4v') ||
      item.content.videoUrl?.toLowerCase().endsWith('.mp4') ||
      item.content.videoUrl?.toLowerCase().endsWith('.mov') ||
      item.content.videoUrl?.toLowerCase().endsWith('.avi') ||
      item.content.videoUrl?.toLowerCase().endsWith('.m4v');

    const hasVideoType =
      item.content.type?.toLowerCase().startsWith('video/') ||
      item.content.type?.toLowerCase() === 'video';

    const isNotRawPhoto = item.content.isRawPhoto === false;
    const isVideo = hasVideoExtension || hasVideoType || isNotRawPhoto;

    let uri = item.content.uri || item.content.videoUrl || item.content.path || '';

    if (uri && uri !== '') {
      uri = uri.startsWith('/')
        ? (uri.startsWith('file://') ? uri : `file://${uri}`)
        : uri;
    }

    const handleThumbnailPress = () => {
      onThumbnailPress(index);
    };

    const isCurrentStory = currentStoryIndex === index;

    return (
      <Animated.View
        key={item.content.uri}
        style={{ transform: [{ translateY: pan.y }] }}
        {...panResponder.panHandlers}
        className={`w-[30px] h-[44px] mr-4 rounded-xl overflow-hidden bg-black ${isCurrentStory ? 'border-2 border-white' : ''}`}
      >
        <TouchableOpacity className='w-full h-full' onPress={handleThumbnailPress}>
          {isVideo ? (
            <Video
              source={{ uri }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
              paused={true}
              muted={true}
            />
          ) : (
            <FastImage
              className='w-full h-full'
              source={{
                uri,
                priority: FastImage.priority.normal
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  }, [currentStoryIndex, onThumbnailPress]);

  const thumbnails = useMemo(() => {
    if (!stories?.content || stories.content.length <= 1) return null;
    
    return stories.content.map((item: StoriesContentData, index: number) => (
      <View key={index} className="relative mr-2">
        {renderItem(item, index)}
        {currentStoryIndex === index && (
          <TouchableOpacity
            onPress={onShowDeleteModal}
            className="absolute bottom-1 left-3"
          >
            <DeleteIcon />
          </TouchableOpacity>
        )}
      </View>
    ));
  }, [stories?.content, currentStoryIndex, renderItem, onShowDeleteModal]);

  if (!stories?.content || stories.content.length <= 1) return null;

  return (
    <View className=' w-ful '>
      <ScrollView
        horizontal
        className='flex-row px-[25px] mt-3'
        showsHorizontalScrollIndicator={false}
      >
        {thumbnails}
      </ScrollView>
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.stories?.content?.length === nextProps.stories?.content?.length &&
    prevProps.currentStoryIndex === nextProps.currentStoryIndex &&
    prevProps.selectedThumbnailIndex === nextProps.selectedThumbnailIndex &&
    prevProps.showDeleteFilesModal === nextProps.showDeleteFilesModal
  );
});

StoryThumbnails.displayName = 'StoryThumbnails';

export default StoryThumbnails;

