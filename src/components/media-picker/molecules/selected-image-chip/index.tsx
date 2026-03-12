import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import CloseIcon from 'assets/svgs/close.svg';

interface SelectedImageChipProps {
  uri: string;
  onDeselect: () => void;
}

export function SelectedImageChip({ uri, onDeselect }: SelectedImageChipProps) {
  const isPhUri = uri?.startsWith('ph://');

  return (
    <View className="w-[60px] h-[60px] mr-2.5 rounded-lg overflow-hidden relative">
      {isPhUri ? (
        <Image
          source={{ uri }}
          className="w-full h-full"
          resizeMode="cover"
        />
      ) : (
        <FastImage
          source={{ uri, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
          className="w-full h-full"
          resizeMode={FastImage.resizeMode.cover}
        />
      )}
      <TouchableOpacity
        className="absolute top-1 right-1 w-[18px] h-[18px] rounded-full bg-black/70 justify-center items-center"
        onPress={onDeselect}
      >
        <CloseIcon width={12} height={12} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}
