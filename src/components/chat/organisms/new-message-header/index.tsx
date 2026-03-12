import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import CloseIcon from 'assets/svgs/close-circle.svg';
import { COLORS } from 'lib/colors';

interface NewMessageHeaderProps {
  onClose: () => void;
  onSelect?: () => void;
  showSelect?: boolean;
  selectLabel?: string;
  title?: string;
}

export function NewMessageHeader({
  onClose,
  onSelect,
  showSelect = false,
  selectLabel = 'Select',
  title = 'New Message'
}: NewMessageHeaderProps) {
  return (
    <View
      style={{ backgroundColor: COLORS.bottomSheetBg }}>
      {/* Handle bar */}
      <View className='flex justify-center items-center pt-3 pb-2'>
        <View className='h-1 w-12 bg-gray-50 rounded-full opacity-30' />
      </View>
      
      <View className='flex-row items-center justify-between px-4 pb-3'>
        <IconButton onPress={onClose}>
          <CloseIcon color='white' width={30} height={30} />
        </IconButton>

        <TextPrimary className='text-xl font-inter font-semibold text-white'>
          {title}
        </TextPrimary>

        {showSelect ? (
          <TouchableOpacity onPress={onSelect} activeOpacity={0.7}>
            <TextPrimary className='text-white text-base font-inter font-medium'>
              {selectLabel}
            </TextPrimary>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 24 }} />
        )}
      </View>
    </View>
  );
}

