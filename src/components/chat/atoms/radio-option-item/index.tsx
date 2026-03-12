import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import { RadioButton } from '../radio-button';
import { COLORS } from 'lib/colors';

export interface RadioOption {
  label: string;
  value: string;
}

interface RadioOptionItemProps {
  option: RadioOption;
  checked: boolean;
  onPress: (value: string) => void;
  showDivider?: boolean;
  disabled?: boolean;
}

export function RadioOptionItem({
  option,
  checked,
  onPress,
  showDivider = true,
  disabled = false
}: RadioOptionItemProps) {
  return (
    <>
      <TouchableOpacity
        onPress={() => !disabled && onPress(option.value)}
        activeOpacity={disabled ? 1 : 0.7}
        disabled={disabled}
        className='flex-row items-center justify-between px-5 py-5'
        style={{ opacity: disabled ? 0.5 : 1 }}>
        <TextPrimary style={{ fontSize: 16 }} className=' font-inter font-regular text-white'>
          {option.label}
        </TextPrimary>
        <RadioButton checked={checked} />
      </TouchableOpacity>
      {showDivider && (
        <View
          className='h-[1px]'
          style={{ backgroundColor:'#FFFFFF0D' }}
        />
      )}
    </>
  );
}

