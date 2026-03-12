import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import StyledFastImage from 'components/styled/fast-image';
import { getAppVersion } from '@lib/utils/version';

// Icons
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
interface AboutMenuItemProps {
  title: string;
  onPress: () => void;
  showArrow?: boolean;
  disabled?: boolean;
}

const AboutMenuItem: React.FC<AboutMenuItemProps> = ({
  title,
  onPress,
  showArrow = true,
  disabled = false
}) => {
  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      className={`flex-row items-center justify-between py-4 px-5 bg-dark-blue-2 mx-4 rounded-lg ${disabled ? 'opacity-50' : ''}`}
      activeOpacity={disabled ? 1 : 0.7}
    >
      <Text className="font-inter text-base font-medium text-white flex-1">
        {title}
      </Text>
      {showArrow && (
        <ArrowRightIcon color="#FFFFFF66" width={20} height={20} />
      )}
    </TouchableOpacity>
  );
};

const AboutAlemXScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'AboutAlemX'>['navigation']>();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handlePrivacyPolicy = useCallback(() => {
    navigation.navigate('PrivacyPolicy' as never);
  }, [navigation]);

  const handleTermsAndConditions = useCallback(() => {
    navigation.navigate('TermsAndConditions' as never);
  }, [navigation]);

  const handleLicenses = useCallback(() => {
    // TODO: Implement licenses screen navigation
    console.log('Licenses pressed');
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="About AlemX"
        customHandle={handleBack}
        // textContainerStyles="ml-10"
        textStyles="text-lg font-bold"
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Menu Items */}
        <View className="mt-6 space-y-4">
          <AboutMenuItem
            title="Privacy Policy"
            onPress={handlePrivacyPolicy}
          />
          
          <AboutMenuItem
            title="Terms & Conditions"
            onPress={handleTermsAndConditions}
          />
          
          <AboutMenuItem
            title="Licenses"
            onPress={handleLicenses}
            disabled
          />
        </View>

        {/* Logo and Version Section */}
        <View className="flex-1 items-center justify-center mt-16 mb-8">
          {/* AlemX Logo */}
          <View className="items-center mb-6">
            <Text className="text-4xl font-bold text-[#EF3A58] mb-2">
              alemx
            </Text>
          </View>
          
          {/* Version Info */}
          <Text className="font-inter text-base font-normal text-white">
            Version {getAppVersion().version}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AboutAlemXScreen;
