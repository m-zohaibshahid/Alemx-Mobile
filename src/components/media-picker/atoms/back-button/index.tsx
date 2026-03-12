import React from 'react';
import { TouchableOpacity } from 'react-native';
import CloseIcon from 'assets/svgs/close.svg';

interface BackButtonProps {
  onPress: () => void;
}

export function BackButton({ onPress }: BackButtonProps) {
  return (
    <TouchableOpacity
      className="bg-gray-2 p-2 rounded-full justify-center items-center"
      onPress={onPress}
    >
      <CloseIcon width={16} height={16} color="#FFFFFF" />
    </TouchableOpacity>
  );
}
