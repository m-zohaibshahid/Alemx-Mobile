import React from 'react';
import { StatusBar, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from 'components/button';
import Title from 'components/typography/title';
import StyledFastImage from 'components/styled/fast-image';
import type { RootStackScreenProps } from 'types/navigation';


function ProfileFilledScreen({ navigation }: RootStackScreenProps<'ProfileFilled'>) {
  function handleButtonPress() {
    navigation.navigate('BottomTabs', {
      screen: 'HomeStack',
      params: {
        screen: 'Home',
      },
    });
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      <View className='flex-1 relative'>
        <View className='flex-1 items-center justify-center mx-10 z-50'>
          <StyledFastImage
             source={require('assets/images/logo-primary.webp')}
            className='w-[103px] h-[28px]'
            resizeMode={FastImage.resizeMode.contain}
          />
          <Title className='mt-8 text-center'>
            You're all set now!
          </Title>
          <Button
            className='mt-20'
            onPress={handleButtonPress}
          >
            Start exploring
          </Button>
        </View>
        <StyledFastImage
          source={require('assets/images/logo-x.png')}
          className='w-full h-full absolute'
        />
      </View>
    </SafeAreaView>
  );
}

export default ProfileFilledScreen;
