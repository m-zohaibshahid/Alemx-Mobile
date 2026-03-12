import React from 'react';
import { View } from 'react-native';

interface MessageRowWrapperProps {
  children: React.ReactNode;
}

export function MessageRowWrapper({ children }: MessageRowWrapperProps) {
  return <View className="mb-2">{children}</View>;
}
