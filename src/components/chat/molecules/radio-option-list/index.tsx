import React from 'react';
import { View } from 'react-native';
import { RadioOptionItem, type RadioOption } from '../../atoms/radio-option-item';
import { COLORS } from 'lib/colors';

interface RadioOptionListProps {
  options: RadioOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
}

export function RadioOptionList({
  options,
  selectedValue,
  onSelect
}: RadioOptionListProps) {
  return (
    <View
      className='rounded-xl overflow-hidden'
      style={{ backgroundColor: COLORS.secondaryBg }}>
      {options.map((option, index) => (
        <RadioOptionItem
          key={option.value}
          option={option}
          checked={selectedValue === option.value}
          onPress={onSelect}
          showDivider={index < options.length - 1}
        />
      ))}
    </View>
  );
}

