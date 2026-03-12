import React from 'react';
import { View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';

import TabHeaderRight from 'components/tab-header-right';
import TextPrimary from 'components/typography/text-primary';

interface WalletHeaderProps {
  title: string;
}

function WalletHeader({ title }: WalletHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5'
      style={{ height: 72 + insets.top }}>
      <View className='flex-row items-center'>
        <TextPrimary className='flex-1 text-xl'>{title}</TextPrimary>
        <TabHeaderRight />
      </View>
    </SafeAreaView>
  );
}

export default WalletHeader;
