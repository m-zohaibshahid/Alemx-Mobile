import React from 'react';
import { TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface FileOptionButtonProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  showBorder?: boolean;
}

export function FileOptionButton({
  icon,
  label,
  onPress,
  showBorder = false,
}: FileOptionButtonProps) {
  return (
    <TouchableOpacity
      className={`flex-row items-center px-4 py-4 ${showBorder ? 'border-b border-[#FFFFFF0D]' : ''}`}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon}
      <TextPrimary className="text-white text-base font-medium ml-3 flex-1">
        {label}
      </TextPrimary>
    </TouchableOpacity>
  );
}
