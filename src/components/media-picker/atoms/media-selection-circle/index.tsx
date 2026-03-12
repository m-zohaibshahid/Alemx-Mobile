import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface MediaSelectionCircleProps {
  isSelected: boolean;
  selectedIndex?: number;
  onPress: (e: any) => void;
}

export function MediaSelectionCircle({
  isSelected,
  selectedIndex = 0,
  onPress,
}: MediaSelectionCircleProps) {
  return (
    <TouchableOpacity
      className={`w-5 h-5 rounded-full border border-white justify-center items-center ${
        isSelected ? 'bg-white' : 'bg-transparent'
      }`}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {isSelected && (
        <TextPrimary className="text-black text-xs font-bold">
          {selectedIndex + 1}
        </TextPrimary>
      )}
    </TouchableOpacity>
  );
}
