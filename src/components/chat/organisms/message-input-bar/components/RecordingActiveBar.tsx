import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface RecordingActiveBarProps {
  formattedTime: string;
}

export function RecordingActiveBar({ formattedTime }: RecordingActiveBarProps) {
  return (
    <View className="flex-1 flex-row items-center p-2 items-center justify-end">
      <View className="w-2 h-2 rounded-full bg-[#DE3652]" />
      <TextPrimary className="text-sm text-white/60 font-regular ml-3">
        {formattedTime}
      </TextPrimary>
    </View>
  );
}
