import React from 'react';
import { TouchableOpacity } from 'react-native';
import CloseIcon from 'assets/svgs/close.svg';

interface WalletCloseButtonProps {
  onPress: () => void;
  color?: string;
}

export function WalletCloseButton({
  onPress,
  color = '#FFFFFF',
}: WalletCloseButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="w-8 h-8 rounded-full items-center justify-center bg-white/10"
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <CloseIcon width={20} height={20} color={color} />
    </TouchableOpacity>
  );
}
