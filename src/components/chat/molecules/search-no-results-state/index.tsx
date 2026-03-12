import React from 'react';
import { View } from 'react-native';
import TextSecondary from 'components/typography/text-secondary';

export function SearchNoResultsState() {
  return (
    <View className="flex-1 justify-center items-center">
      <TextSecondary className="text-txt-dm-secondary text-center">
        No results found
      </TextSecondary>
    </View>
  );
}
