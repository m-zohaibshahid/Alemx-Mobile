import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import Title from 'components/typography/title';
import TextPrimary from 'components/typography/text-primary';
import Toast from 'react-native-toast-message';

import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import * as Keychain from 'react-native-keychain';

import FaceIdIcon from 'assets/svgs/stepper/face_id.svg';
import TouchIdIcon from 'assets/svgs/stepper/touch_id.svg';
import { getBiometricToken } from 'services/user';
import BtnSubmit from '../components/btn-submit';
import LoadingModal from 'components/modals/loading';

interface Step4QuickAccessProps {
  setCurrentStep: (step: number) => void;
}

const rnBiometrics = new ReactNativeBiometrics();

const getBiometricAssets = (biometryType: string | null) => {
  switch (biometryType) {
    case BiometryTypes.FaceID:
      return { Icon: FaceIdIcon, title: 'Face ID', description: 'Face ID' };
    case BiometryTypes.TouchID:
      return { Icon: TouchIdIcon, title: 'Touch ID', description: 'Touch ID' };
    case BiometryTypes.Biometrics:
    default:
      return {
        Icon: TouchIdIcon,
        title: 'Biometric Access',
        description: 'biometrics'
      };
  }
};

const Step4_QuickAccess = ({ setCurrentStep }: Step4QuickAccessProps) => {
  const [biometryType, setBiometryType] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSensor = async () => {
      try {
        const { available, biometryType: type } =
          await rnBiometrics.isSensorAvailable();

        if (available && type) {
          setBiometryType(type);
        }
      } catch (e) {
        console.error('Biometrics check failed', e);
      } finally {
        setIsLoading(false);
      }
    };

    checkSensor();
  }, []);

  const handleContinue = async () => {
    try {
      const { data } = await getBiometricToken();
      const authToken = data.biometric_token;

      if (!authToken) {
        Toast.show({
          type: 'error',
          text1: 'Error: auth token is missing.'
        });
        return;
      }

      if (!biometryType) {
        Toast.show({ type: 'error', text1: 'Biometrics not available.' });
        return;
      }

      const { success, error } = await rnBiometrics.simplePrompt({
        promptMessage: 'Confirm your identity'
      });

      if (!success) {
        if (error !== 'User cancellation') {
          Toast.show({ type: 'error', text1: 'Authentication failed.' });
        }
        return;
      }

      await Keychain.setGenericPassword('user123', authToken, {
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_CURRENT_SET,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY
      });

      Toast.show({
        type: 'success',
        text1: 'Biometrics successfully registered.'
      });
      setCurrentStep(5);
    } catch (e) {
      console.error('Registration error:', e);
      Toast.show({
        type: 'error',
        text1: 'An error occurred during registration.'
      });
    }
  };

  if (isLoading) {
    return <LoadingModal />;
  }

  if (!biometryType) {
    return (
      <View className='flex-1 justify-center items-center px-5'>
        <TextPrimary className='text-center text-txt-dm-secondary'>
          Biometrics are not available on this device.
        </TextPrimary>
      </View>
    );
  }

  const { Icon, title, description } = getBiometricAssets(biometryType);

  return (
    <View className='flex-1 justify-between'>
      <View className='flex-1 justify-center items-center px-5'>
        <Icon width={80} height={80} color='#E94057' />
        <Title className='text-center mt-6 mb-2'>Set up {title}</Title>
        <TextPrimary className='text-center text-txt-dm-secondary'>
          Enable {description} to skip entering the code every time you log in.
        </TextPrimary>
      </View>
      <BtnSubmit
        handleContinue={() => handleContinue()}
        title='Enable'
        disabled={false}
      />
    </View>
  );
};

export default Step4_QuickAccess;
