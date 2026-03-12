import React from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import { COLORS } from 'lib/colors';
import type { ChatsStackScreenProps } from 'types/navigation';

const PHOTO_PICKER_OPTIONS = [
  { label: 'Take a photo', value: 'camera' },
  { label: 'Choose from gallery', value: 'gallery' },
  { label: 'Delete', value: 'delete' }
];

function PhotoPickerOptionsScreen({
  route,
  navigation
}: ChatsStackScreenProps<'PhotoPickerOptions'>) {
  const { onSelect } = route.params;

  function handleBack() {
    navigation.goBack();
  }

  function handleSelect(value: 'camera' | 'gallery' | 'delete') {
    if (onSelect) {
      onSelect(value);
    }
    navigation.goBack();
  }

  return (
    <SafeAreaView
      className='flex-1'
      style={{ backgroundColor: COLORS.bottomSheetBg }}
      edges={['top']}>
      {/* Header */}
      <View className='flex-row items-center justify-between px-4 py-3'>
        <IconButton onPress={handleBack}>
          <ArrowLeftIcon color='white' width={24} height={24} />
        </IconButton>

        <TextPrimary className='text-xl font-inter font-semibold text-white'>
          Choose Photo
        </TextPrimary>

        <View style={{ width: 24 }} />
      </View>

      {/* Options List */}
      <ScrollView
        className='flex-1 px-4 pt-4'
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}>
        <View
          className='rounded-xl overflow-hidden'
          style={{ backgroundColor: COLORS.secondaryBg }}>
          {PHOTO_PICKER_OPTIONS.map((option, index) => (
            <React.Fragment key={option.value}>
              <TouchableOpacity
                onPress={() => handleSelect(option.value as 'camera' | 'gallery' | 'delete')}
                activeOpacity={0.7}
                className='flex-row items-center justify-between px-4 py-4'>
                <TextPrimary className='text-base font-inter font-regular text-white'>
                  {option.label}
                </TextPrimary>
              </TouchableOpacity>
              {index < PHOTO_PICKER_OPTIONS.length - 1 && (
                <View
                  className='h-[1px]'
                  style={{ backgroundColor: COLORS.brdrPrimaryDm }}
                />
              )}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default PhotoPickerOptionsScreen;

