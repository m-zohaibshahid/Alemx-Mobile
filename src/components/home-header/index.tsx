import React from 'react';
import { View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';

import TabHeaderRight from 'components/tab-header-right';
import StyledFastImage from 'components/styled/fast-image';

import { HOME_HEADER_HEIGHT } from 'lib/constants/home-utils';

function HomeHeader() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5'
      style={{ height: HOME_HEADER_HEIGHT + insets.top }}>
      <View className='flex-row items-center'>
        <View className='flex-1'>
          <StyledFastImage
            source={require('assets/images/logo-primary.webp')}
            className='w-[90px] h-6'
            resizeMode='contain'
          />
        </View>
        <TabHeaderRight />
      </View>
    </SafeAreaView>
  );
}

export default HomeHeader;
