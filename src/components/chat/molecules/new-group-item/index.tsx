import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import NewGroupIcon from 'assets/svgs/new-group.svg';
import { COLORS } from 'lib/colors';

interface NewGroupItemProps {
  onPress: () => void;
}

export function NewGroupItem({ onPress }: NewGroupItemProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ backgroundColor: COLORS.bottomSheetBg }}
      className='flex-row items-center px-4 py-3 border-b border-brdr-primary-dm'>
      <View className='w-8 h-8 items-center justify-center mr-3'>
        <NewGroupIcon color='white' width={24} height={24} />
      </View>
      <TextPrimary className='text-base font-inter font-medium text-white'>
        New Group
      </TextPrimary>
    </TouchableOpacity>
  );
}

