import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface PlaceholderStateProps {
  message: string;
  children?: React.ReactNode;
}

export function PlaceholderState({ message, children }: PlaceholderStateProps) {
  return (
    <View className="flex-1 justify-center items-center p-5">
      <TextPrimary className="text-white text-base">{message}</TextPrimary>
      {children}
    </View>
  );
}
