import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from 'lib/colors';

export function LoadMoreFooter() {
  return (
    <View className="py-4 items-center justify-center">
      <ActivityIndicator size="small" color={COLORS.primary} />
    </View>
  );
}
