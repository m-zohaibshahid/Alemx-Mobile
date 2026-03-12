import React from 'react';
import { TouchableOpacity } from 'react-native';
import RadioButtonIcon from 'assets/svgs/radio-button.svg';
import RadioButtonSelectedIcon from 'assets/svgs/radio-button-selected.svg';

interface SelectionCheckboxProps {
  isSelected: boolean;
  onPress: () => void;
  alignRight?: boolean;
}

export function SelectionCheckbox({
  isSelected,
  onPress,
  alignRight = false,
}: SelectionCheckboxProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ marginRight: alignRight ? 0 : 12, marginLeft: alignRight ? 12 : 0 }}
      activeOpacity={0.7}
    >
      {isSelected ? (
        <RadioButtonSelectedIcon width={24} height={24} />
      ) : (
        <RadioButtonIcon width={24} height={24} />
      )}
    </TouchableOpacity>
  );
}
