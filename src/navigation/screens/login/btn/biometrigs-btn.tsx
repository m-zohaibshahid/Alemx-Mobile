import React, { useState, useEffect } from 'react';
import {
  Alert,
  TouchableOpacity,
  Text
} from 'react-native';
import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import * as Keychain from 'react-native-keychain';
import Toast from 'react-native-toast-message';

import FaceIdIcon from 'assets/svgs/stepper/face_id.svg';
import TouchIdIcon from 'assets/svgs/stepper/touch_id.svg';
import { biometricLogin } from 'services/user';

const getBiometricAssets = biometryType => {
  switch (biometryType) {
    case BiometryTypes.FaceID:
      return { Icon: FaceIdIcon, title: 'Face ID' };
    case BiometryTypes.TouchID:
      return { Icon: TouchIdIcon, title: 'Touch ID' };
    case BiometryTypes.Biometrics:
    default:
      return { Icon: TouchIdIcon, title: 'Biometrics' };
  }
};

const rnBiometrics = new ReactNativeBiometrics();

const BiometricLoginButton = ({
  onLoginSuccess
}: {
  onLoginSuccess: (token: string) => void;
}) => {
  const [biometryType, setBiometryType] = useState(null);
  const [isBiometricLoginAvailable, setIsBiometricLoginAvailable] =
    useState(false);

  useEffect(() => {
    const checkBiometricSetup = async () => {
      try {
        const credentials = await Keychain.hasGenericPassword();
        if (credentials) {
          setIsBiometricLoginAvailable(true);
          console.log('credentials', credentials);
          const { available, biometryType: type } =
            await rnBiometrics.isSensorAvailable();
          if (available) {
            setBiometryType(type);
          }
        }
      } catch (error) {
        console.error('Failed to check biometric setup:', error);
      }
    };

    checkBiometricSetup();
  }, []);

  const handleLogin = async () => {
    if (!isBiometricLoginAvailable) {
      Alert.alert(
        'Biometric login not set up',
        'Please set up biometric access first.'
      );
      return;
    }

    try {
      const credentials = await Keychain.getGenericPassword({
        authenticationPrompt: {
          title: 'Authenticate to log in'
        }
      });

      if (credentials) {
        console.log('Successfully authenticated!');
        const { password: token } = credentials;
        console.log('token', token);
        const data = await biometricLogin({ biometric_token: token });
        console.log('data', data);

        Toast.show({ type: 'success', text1: 'Login successful!' });
        onLoginSuccess(data.access_token);
      } else {
        Toast.show({ type: 'error', text1: 'Could not retrieve credentials.' });
      }
    } catch (error: any) {
      console.log('Biometric login failed:', error);
      
      // Handle different types of errors
      let errorMessage = 'Authentication failed.';
      
      if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        errorMessage = 'Please check your internet connection and try again.';
      } else if (error?.message?.includes('Network Error') || error?.message?.includes('timeout')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      Toast.show({ type: 'error', text1: errorMessage });
    }
  };

  if (!isBiometricLoginAvailable || !biometryType) {
    return null;
  }

  const { Icon } = getBiometricAssets(biometryType);

  return (
    <TouchableOpacity
      onPress={handleLogin}
      className='mt-6  rounded-full px-4 py-2 flex-row items-center justify-center'>
      <Icon width={36} height={36} color='#FFF' />
      {/* <Text style={styles.buttonText}>Log in with {title}</Text> */}
    </TouchableOpacity>
  );
};

export default BiometricLoginButton;
