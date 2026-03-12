import React from 'react';
import { TouchableOpacity, Text } from 'react-native';

interface QuickAddButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function QuickAddButton({ label, onPress, disabled }: QuickAddButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      className={`px-3.5 py-2 rounded-[20px] border border-[#FFFFFF1A] mx-1.5 ${
        disabled ? 'opacity-40' : ''
      }`}
      activeOpacity={0.7}
    >
      <Text className="text-[#FFFFFF] text-[13px] font-regular">{label}</Text>
    </TouchableOpacity>
  );
}
