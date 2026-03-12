import React from 'react';
import { View } from 'react-native';

import TextLink from 'components/typography/text-link';
import TextSecondary from 'components/typography/text-secondary';
import { useNavigation } from '@react-navigation/native';
import { AuthStackScreenProps } from 'types/navigation';


function AuthFooter() {
  const navigation = useNavigation<AuthStackScreenProps<'Login'>['navigation']>();

  function handleNavigatePress(screen: 'TermsAndConditions' | 'PrivacyPolicy') {
    navigation.navigate(screen);
  }

  return (
    <>
      <View className='flex-row items-center justify-center mt-8 mb-2'>
        <TextSecondary className='text-xs'>
          By proceeding you agree with our
        </TextSecondary>
        <TextLink
          onPress={() => handleNavigatePress('TermsAndConditions')}
          className='text-xs font-int-regular ml-1 text-txt-dm-secondary underline'
        >
          Terms & Conditions
        </TextLink>
      </View>
      <TextLink
        onPress={() => handleNavigatePress('PrivacyPolicy')}
        className='text-xs font-int-regular text-txt-dm-secondary underline text-center'
      >
        Privacy Policy
      </TextLink>
    </>
  );
}

export default AuthFooter;
