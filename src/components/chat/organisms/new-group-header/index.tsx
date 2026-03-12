import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import CloseIcon from 'assets/svgs/close-circle.svg';
import { COLORS } from 'lib/colors';

interface NewGroupHeaderProps {
  onClose: () => void;
  onNext?: () => void;
  showNext?: boolean;
}

export function NewGroupHeader({
  onClose,
  onNext,
  showNext = false
}: NewGroupHeaderProps) {
  return (
    <View style={{ backgroundColor: COLORS.bottomSheetBg }}>
      <View className='flex-row items-center justify-between px-4 py-3'>
        <IconButton onPress={onClose}>
          <CloseIcon color='white' width={30} height={30} />
        </IconButton>

        <TextPrimary className='text-xl font-inter font-semibold text-white'>
          New Group
        </TextPrimary>

        {showNext ? (
          <TouchableOpacity onPress={onNext} activeOpacity={0.7}>
            <Text className='text-white text-base font-inter font-medium'>
              Next
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 30 }} />
        )}
      </View>
    </View>
  );
}

