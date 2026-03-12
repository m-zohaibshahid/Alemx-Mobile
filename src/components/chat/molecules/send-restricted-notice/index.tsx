import React from 'react';
import { View } from 'react-native';
import { COLORS } from 'lib/colors';
import TextSecondary from 'components/typography/text-secondary';

export function SendRestrictedNotice() {
  return (
    <View
      className="py-4 px-4 border-t border-white/10 items-center justify-center"
      style={{ backgroundColor: COLORS.bottomSheetBg }}
    >
      <TextSecondary className="text-sm text-gray-20">
        Only admins can send messages
      </TextSecondary>
    </View>
  );
}
