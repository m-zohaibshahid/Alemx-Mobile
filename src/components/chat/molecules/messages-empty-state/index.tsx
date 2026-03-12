import React from 'react';
import { View } from 'react-native';
import TextSecondary from 'components/typography/text-secondary';

export function MessagesEmptyState() {
  return (
    <View className="flex-1 justify-center items-center">
      <TextSecondary className="text-txt-dm-secondary text-center mx-4">
        No messages yet. Start the conversation!
      </TextSecondary>
    </View>
  );
}
