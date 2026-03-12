import React from 'react';
import { TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface PermissionButtonProps {
  onPress: () => void;
  label?: string;
}

export function PermissionButton({
  onPress,
  label = 'Grant Permission',
}: PermissionButtonProps) {
  return (
    <TouchableOpacity
      className="bg-purple px-5 py-3 rounded-lg"
      onPress={onPress}
      activeOpacity={0.8}
    >
      <TextPrimary className="text-white text-base font-semibold">
        {label}
      </TextPrimary>
    </TouchableOpacity>
  );
}
