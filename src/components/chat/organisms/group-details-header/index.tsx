import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import { COLORS } from 'lib/colors';

interface GroupDetailsHeaderProps {
  onBack: () => void;
  onCreate?: () => void;
  canCreate?: boolean;
}

export function GroupDetailsHeader({
  onBack,
  onCreate,
  canCreate = false
}: GroupDetailsHeaderProps) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.bottomSheetBg }}>
      <View className='flex-row items-center justify-between px-4 py-3'>
        <IconButton onPress={onBack}>
          <ArrowLeftIcon color='white' width={24} height={24} />
        </IconButton>

        <TextPrimary className='text-xl font-inter font-semibold text-white'>
          New Group
        </TextPrimary>

        {canCreate ? (
          <TouchableOpacity onPress={onCreate} activeOpacity={0.7}>
            <Text className='text-white text-base font-inter font-medium'>
              Create
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity disabled activeOpacity={0.7}>
            <Text className='text-gray-50 text-base font-inter font-medium opacity-50'>
              Create
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

