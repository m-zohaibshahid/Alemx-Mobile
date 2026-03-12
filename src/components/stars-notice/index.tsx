import React from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { BlurView } from '@react-native-community/blur';
import StarsIcon from 'assets/svgs/stars.svg';

function StarsNotice({
  isOpen,
  setIsOpen
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={() => setIsOpen(false)}
      onBackButtonPress={() => setIsOpen(false)}
      backdropOpacity={0.7}
      animationIn='fadeIn'
      animationOut='fadeOut'
      customBackdrop={
        <Pressable
          style={{
            flex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0
          }}
          onPress={() => setIsOpen(false)}>
          <BlurView
            style={{
              flex: 1
            }}
            blurType='dark'
            blurAmount={24}
            reducedTransparencyFallbackColor='black'
          />
        </Pressable>
      }>
      <View className='flex-1 justify-center items-center'>
        <View className='bg-dm-primary w-full px-4 pt-[46px] pb-[52px] rounded-2xl items-center'>
          <StarsIcon />
          <Text className='font-inter text-2xl font-normal text-lm-primary mt-6'>
            Congratulations!
          </Text>
          <View className='flex-row items-center'>
            <Text className='font-inter text-2xl font-normal text-lm-primary'>
              You got{' '}
            </Text>
            <Text className='font-inter text-2xl font-bold text-lm-primary'>
              5 stars.
            </Text>
          </View>
          <Text className='font-inter text-base font-normal mt-4 text-center text-gray-11'>
            You can use these stars to mark any user as starred (One star to one
            user). Starred users get commission from your transactions and will
            have priority over regular users.
          </Text>
          <TouchableOpacity
            className='bg-red-1 rounded-lg justify-center items-center h-[49px] w-full mt-6'
            onPress={() => setIsOpen(false)}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              GOT IT
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default StarsNotice;
