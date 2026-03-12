import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';

const ChangePasswordSuccessScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordSuccess'>['navigation']>();

  const handleContinue = useCallback(() => {
    // Navigate back to profile settings
    navigation.navigate('myProfileSettings');
  }, [navigation]);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      

      <View className="flex-1 px-6 justify-center items-center">
        {/* Success Content */}
        <View className="items-center">
          {/* Success Title */}
          <Text className="font-inter text-2xl font-bold text-white text-center mb-4">
            Your password updated!
          </Text>
          
          {/* Success Message */}
          <Text className="font-inter text-base font-normal text-[#FFFFFF99] text-center mb-12 leading-6">
            Let's log you in with your new credentials.
          </Text>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          className="bg-red-8 rounded-xl h-14 w-full justify-center items-center"
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text className="font-inter text-base font-semibold text-white">
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChangePasswordSuccessScreen;
