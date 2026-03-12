import React from 'react';
import { View } from 'react-native';
import { WalletCloseButton, WalletTitle } from '../atoms';

interface WalletHeaderProps {
  title: string;
  onClose: () => void;
}

export function WalletHeader({ title, onClose }: WalletHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-4 pt-2 pb-4">
      <WalletCloseButton onPress={onClose} />
      <View
        className="absolute left-0 right-0 items-center justify-center"
        pointerEvents="none"
      >
        <WalletTitle title={title} />
      </View>
      <View className="w-8 h-8" />
    </View>
  );
}
