import React from 'react';
import { TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface EditingOptionButtonProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function EditingOptionButton({
  icon,
  label,
  onPress,
  disabled = false,
}: EditingOptionButtonProps) {
  return (
    <TouchableOpacity
      className={`items-center justify-center bg-gray-2 rounded-2xl h-[76px] w-[76px] ${disabled ? 'opacity-50' : ''}`}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {icon}
      <TextPrimary
        className={`text-xs font-normal ${disabled ? 'text-gray-400' : 'text-white'}`}
      >
        {label}
      </TextPrimary>
    </TouchableOpacity>
  );
}
