import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import { COLORS } from 'lib/colors';

const VALUE_LABELS: Record<string, string> = {
  off: 'Off',
  '1day': '1 day',
  '1week': '1 week',
  '1month': '1 month',
  '3months': '3 months',
  '6months': '6 months',
  '1year': '1 year'
};

interface AutoDeleteSectionProps {
  value: string;
  onPress: () => void;
}

export function AutoDeleteSection({
  value,
  onPress
}: AutoDeleteSectionProps) {
  const displayValue = VALUE_LABELS[value] || 'Off';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className='px-4 py-4'>
      <View className='flex-row items-center justify-between mb-2'>
        <TextPrimary className='text-base font-inter font-medium text-white'>
          Auto-Delete Messages
        </TextPrimary>
        <ArrowRightIcon color='white' width={20} height={20} />
      </View>
      <View className='flex-row items-center justify-between'>
        <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
          {displayValue}
        </TextSecondary>
      </View>
      <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary mt-2'>
        Automatically delete messages in this group for everyone after a period of time.
      </TextSecondary>
    </TouchableOpacity>
  );
}

