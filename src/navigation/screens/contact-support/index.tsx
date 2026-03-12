import React from 'react';
import { TouchableOpacity, View, Text, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';

import ScreenHeader from 'components/screen-header';

// import SaraAvatar from 'assets/svgs/sara-avatar.svg';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function ContactSupportScreen({ navigation }: ScreenProps) {
  function handleNavigateToFAQ() {
    navigation.navigate('FAQ');
  }

  function handleNavigateToContactForm() {
    navigation.navigate('ContactForm');
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Contact Support'
        customHandle={() => navigation.goBack()}
        rightElement={<View className='w-[32px]' />}
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View className='flex-1' />
      {/* <ScrollView>
        <View className='items-center mt-12'>
          <View className='border-[26px] border-[#c11b171a] rounded-full'>
            <View className='border-[15px] border-[#c11b1733] rounded-full'>
              <SaraAvatar />
            </View>
          </View>
          <Text className='font-inter text-base font-normal text-lm-primary mt-[37px]'>
            Hello, I’m Sara!
          </Text>
          <Text className='font-inter text-xs font-normal text-lm-primary text-center max-w-[244px] mt-4'>
            Lorem ipsum dolor sit amet, sea simul facilisis vituperata ea, mea
            eirmod prompta invenire te.
          </Text>
        </View>
      </ScrollView>
      <TouchableOpacity
        className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9'
        onPress={() => {}}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          START CHAT WITH SARA
        </Text>
      </TouchableOpacity> */}
      <View className='flex-row items-center mx-4 mb-1'>
        <TouchableOpacity
          className='rounded-lg justify-center items-center flex-1 h-[49px] mt-2 border border-red-1'
          onPress={handleNavigateToContactForm}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            CONTACT SUPPORT
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='rounded-lg justify-center items-center w-[126px] h-[49px] ml-2 mt-2 border border-red-1'
          onPress={handleNavigateToFAQ}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            FAQ
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default ContactSupportScreen;
