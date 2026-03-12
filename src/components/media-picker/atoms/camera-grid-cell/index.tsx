import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import CameraIcon from 'assets/svgs/camera.svg';

interface CameraGridCellProps {
  onPress: () => void;
  size: number;
}

export function CameraGridCell({ onPress, size }: CameraGridCellProps) {
  return (
    <TouchableOpacity
      style={{ width: size, height: size }}
      className="rounded-none bg-black justify-center items-center"
      onPress={onPress}
      activeOpacity={0.8}
    >
      <CameraIcon width={32} height={32} color="#FFFFFF" />
      <TextPrimary className="text-white text-xs mt-1.5 font-medium">
        Camera
      </TextPrimary>
    </TouchableOpacity>
  );
}
