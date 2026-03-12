import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import VideoPlayIcon from 'assets/svgs/video-play.svg';
import { MediaSelectionCircle } from 'components/media-picker/atoms/media-selection-circle';
import type { MediaItem } from 'components/media-picker/types';

interface MediaGridItemProps {
  item: MediaItem;
  isSelected: boolean;
  selectedIndex: number;
  imageSize: number;
  onPress: () => void;
  onSelectionPress: (e: any) => void;
}

export function MediaGridItem({
  item,
  isSelected,
  selectedIndex,
  imageSize,
  onPress,
  onSelectionPress,
}: MediaGridItemProps) {
  const isPhUri = item.uri?.startsWith('ph://');

  return (
    <TouchableOpacity
      style={{ width: imageSize, height: imageSize, margin: 2 }}
      className="relative"
      onPress={onPress}
      activeOpacity={0.8}
    >
      {isPhUri ? (
        <Image
          source={{ uri: item.uri }}
          className="w-full h-full"
          resizeMode="cover"
        />
      ) : (
        <FastImage
          source={{ uri: item.uri }}
          className="w-full h-full"
          resizeMode={FastImage.resizeMode.cover}
        />
      )}
      {item.mediaType === 'video' && (
        <View className="absolute bottom-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 rounded">
          <VideoPlayIcon width={16} height={16} color="#FFFFFF" />
        </View>
      )}
      <View className="absolute top-2 right-2" pointerEvents="box-none">
        <MediaSelectionCircle
          isSelected={isSelected}
          selectedIndex={selectedIndex}
          onPress={onSelectionPress}
        />
      </View>
    </TouchableOpacity>
  );
}
