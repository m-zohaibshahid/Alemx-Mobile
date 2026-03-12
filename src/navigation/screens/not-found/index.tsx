import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ghost from 'assets/svgs/ghost.svg';

export default function NotFoundScreen() {
  const navigation = useNavigation();

  return (
    <View className='flex-1 bg-[#151522] items-center justify-center'>
      <Ghost />
      <Text className='text-2xl font-bold text-white mb-3 mt-5'>Whoops!</Text>
      <Text className='text-base text-[#B0B0C3] text-center mb-8'>
        Looks like this page{'\n'}is missing.
      </Text>
      <TouchableOpacity
        className='bg-[#232334] rounded-2xl py-4 px-12 min-w-[244px] items-center'
        onPress={() => navigation.goBack()}>
        <Text className='text-white text-lg font-medium'>Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}
