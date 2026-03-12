import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { COLORS } from 'lib/colors';

interface RadioButtonProps {
  checked: boolean;
  onPress?: () => void;
  size?: number;
}

export function RadioButton({
  checked,
  onPress,
  size = 22
}: RadioButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className='rounded-full border items-center justify-center'
      style={{
        width: size,
        height: size,
        borderColor: checked ? COLORS.red : 'rgba(255, 255, 255, 0.4)',
        borderWidth: 1.5
      }}>
      {checked && (
        <View
          className='rounded-full bg-red'
          style={{
            width: size * 0.45,
            height: size * 0.45
          }}
        />
      )}
    </TouchableOpacity>
  );
}

