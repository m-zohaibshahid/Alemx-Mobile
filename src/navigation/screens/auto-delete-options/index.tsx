import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import { RadioOptionList } from 'components/chat/molecules/radio-option-list';
import { COLORS } from 'lib/colors';
import type { ChatsStackScreenProps } from 'types/navigation';
import type { RadioOption } from 'components/chat/atoms/radio-option-item';

const AUTO_DELETE_OPTIONS: RadioOption[] = [
  { label: 'Off', value: 'off' },
  { label: '1 day', value: '1day' },
  { label: '1 week', value: '1week' },
  { label: '1 month', value: '1month' },
  { label: '3 months', value: '3months' },
  { label: '6 months', value: '6months' },
  { label: '1 year', value: '1year' }
];

function AutoDeleteOptionsScreen({
  route,
  navigation
}: ChatsStackScreenProps<'AutoDeleteOptions'>) {
  const { currentValue, onSelect } = route.params;
  const [selectedValue, setSelectedValue] = useState(currentValue || 'off');

  function handleBack() {
    navigation.goBack();
  }

  function handleSelect(value: string) {
    setSelectedValue(value);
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
          Auto-Delete Messages
        </TextPrimary>

        <View style={{ width: 24 }} />
      </View>

      {/* Options List */}
      <ScrollView
        className='flex-1 px-4 pt-4'
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}>
        <RadioOptionList
          options={AUTO_DELETE_OPTIONS}
          selectedValue={selectedValue}
          onSelect={handleSelect}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

export default AutoDeleteOptionsScreen;

