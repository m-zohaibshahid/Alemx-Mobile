import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import BackArrowIcon from 'assets/svgs/backArrowIcon.svg';

interface ChooseTokenHeaderProps {
  onBack: () => void;
}

export function ChooseTokenHeader({ onBack }: ChooseTokenHeaderProps) {
  return (
    <View className="flex-row items-center px-4 pt-2 pb-4">
      <TouchableOpacity
        onPress={onBack}  
        style={{
          backgroundColor: '#FFFFFF0D',
          padding: 8,
          borderRadius: 100,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        activeOpacity={0.7}
      >
        <BackArrowIcon width={16} height={16} color="#FFFFFF" />
      </TouchableOpacity>
      <View className="flex-1 items-center mr-9">
        <Text className="text-white text-lg font-semibold">Choose token</Text>
      </View>
      <View className="w-5 h-9" />
    </View>
  );
}
