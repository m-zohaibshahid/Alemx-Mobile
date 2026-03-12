import React, { memo } from 'react';
import { View, Text } from 'react-native';
import { COLORS } from 'lib/colors';

interface SectionHeaderProps {
  title: string;
}

export const SectionHeader = memo(function SectionHeader({ title }: SectionHeaderProps) {
  return (
    <View style={{ backgroundColor: COLORS.bottomSheetBg }} className='px-4 py-2'>
      <Text className='text-txt-dm-secondary text-sm font-inter font-semibold uppercase'>
        {title}
      </Text>
    </View>
  );
});

