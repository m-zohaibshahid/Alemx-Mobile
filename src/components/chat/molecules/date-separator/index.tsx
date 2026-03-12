import React from 'react';
import { View, StyleSheet } from 'react-native';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';

interface DateSeparatorProps {
  date: string;
}

export function DateSeparator({ date }: DateSeparatorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary px-3'>
        {date}
      </TextSecondary>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.brdrPrimaryDm
  }
});

