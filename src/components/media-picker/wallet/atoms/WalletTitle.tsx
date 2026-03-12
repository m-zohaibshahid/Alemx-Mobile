import React from 'react';
import { Text } from 'react-native';

interface WalletTitleProps {
  title: string;
}

export function WalletTitle({ title }: WalletTitleProps) {
  return <Text className="text-white text-lg font-semibold">{title}</Text>;
}
