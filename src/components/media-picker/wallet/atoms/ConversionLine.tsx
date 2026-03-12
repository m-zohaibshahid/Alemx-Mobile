import React from 'react';
import { Text } from 'react-native';

interface ConversionLineProps {
  text: string;
}

export function ConversionLine({ text }: ConversionLineProps) {
  return (
    <Text className="text-white/60 text-xs mt-1.5 text-center">
      {text}
    </Text>
  );
}
