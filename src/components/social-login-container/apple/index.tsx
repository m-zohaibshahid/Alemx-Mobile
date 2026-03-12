import { useCallback, useState } from 'react';
import { AppState, AppStateStatus, TouchableOpacity } from 'react-native';
import { useMMKVString } from 'react-native-mmkv';
import {
  appleAuth,
  AppleRequestResponse,
} from '@invertase/react-native-apple-authentication';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import { StorageConfig } from 'lib/config/storage';
import { secureStorage } from 'lib/storage/secure';
import LoadingModal from 'components/modals/loading';
import { oauthLogin, oauthRegister } from 'services/user';
import type { RootStackScreenProps } from 'types/navigation';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';
import AppleIcon from 'assets/svgs/AppleIcon.svg';


interface Props {
  authType: 'login' | 'register';
}

function AppleSignInButton({ authType }: Props) {
  const [loading, setLoading] = useState(false);
  const setUser = useUser(state => state.setUser);
  const navigation = useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();

  const [savedAppleIdEmail, setSavedAppleIdEmail] = useMMKVString(StorageConfig.appleIdEmail);
  const [savedAppleIdUsername, setSavedAppleIdUsername] = useMMKVString(StorageConfig.appleIdUsername);

  const referralCodeFromStorage = secureStorage.getString(StorageConfig.installReferrer);
  const [referralCode, setReferralCode] = useState(referralCodeFromStorage);

  async function handleAppleIDPress() {
    try {
      console.log('🍎 Starting Apple Sign-In...');

      const appleResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });

      console.log('🍎 Apple Sign-In response received');

      if (!appleResponse.identityToken || !appleResponse.authorizationCode) {
        console.log('❌ Apple Sign-In failed - missing token or auth code');
        showErrorToast('Apple Sign-In failed');
        return;
      }

      if (appleResponse?.fullName?.givenName && appleResponse.fullName?.familyName) {
        const username = `${appleResponse.fullName?.givenName} ${appleResponse.fullName?.familyName}`;
        setSavedAppleIdUsername(username);
      }

      if (appleResponse?.email) {
        setSavedAppleIdEmail(appleResponse.email);
      }

      console.log('✅ Apple Sign-In successful, processing OAuth...');
      setLoading(true);

      if (authType === 'login') {
        await handleOAuthAppleLogin(appleResponse);
      }

      if (authType === 'register') {
        await handleOAuthAppleRegister(appleResponse);
      }
    } catch (error: any) {
      console.log('❌ Apple Sign-In error:', error);
      console.log('Error code:', error?.code);
      console.log('Error message:', error?.message);
      console.log('Full error:', JSON.stringify(error, null, 2));
      setLoading(false);

      // Handle user cancellation
      if (error.code === '1001') {
        console.log('Apple Sign-In cancelled by user');
        return;
      }

      // Handle specific Apple Auth errors
      if (error.code === '1000') {
        console.log('⚠️ Apple Sign-In Error 1000: Not available');
        console.log('Possible causes:');
        console.log('1. Running on iOS Simulator (Apple Sign-In only works on real devices)');
        console.log('2. Sign in with Apple capability not enabled in Xcode');
        console.log('3. Bundle ID not registered for Sign in with Apple in Apple Developer Portal');
        showErrorToast('Apple Sign-In only works on physical iOS devices');
        return;
      }

      if (error.code === '1002') {
        showErrorToast('Invalid Apple Sign-In response');
        return;
      }

      showErrorToast('Failed to sign in with Apple. Please try again.');
    }
  }

  async function handleOAuthAppleLogin(appleResponse: AppleRequestResponse) {
    if (!appleResponse) return;

    try {
      console.log('📤 Sending Apple OAuth login request...');

      const res = await oauthLogin({
        idToken: appleResponse.identityToken!,
        data: {
          provider: 'apple',
          authorization_code: appleResponse.authorizationCode,
          user_id: appleResponse.user,
        },
      });

      setLoading(false);

      if (res && res.data && res.success) {
        console.log('✅ Apple OAuth login successful');
        setUser(res.data);
        
        // Check KYC status after successful login
        try {
          await fetchKycStatus();
        } catch (kycError) {
          console.error('❌ Error checking KYC status after Apple login:', kycError);
        }
      } else {
        console.log('❌ Apple OAuth login failed - invalid response');
        showErrorToast('Unable to login right now');
      }

    } catch (error) {
      console.log('❌ Apple OAuth login error:', error);
      // @ts-ignore
      const errorMessage = error?.response?.data?.error || 'Unable to login right now';

      setLoading(false);
      showErrorToast(errorMessage);
    }
  }

  async function handleOAuthAppleRegister(appleResponse: AppleRequestResponse) {
    if (!appleResponse) return;

    try {
      const username = `${appleResponse.fullName?.givenName} ${appleResponse.fullName?.familyName}`;

      const data = {
        email: appleResponse.email || savedAppleIdEmail || '',
        phone: '',
        photo: '',
        provider: 'apple',
        user_id: appleResponse.user,
        username: username || '',
        authorization_code: appleResponse.authorizationCode,
        referral_code: referralCode || '',
      } as const;

      console.log('📤 Sending Apple OAuth register request...');
      console.log('User ID:', appleResponse.user);
      console.log('Email:', data.email);

      const res = await oauthRegister({
        data,
        idToken: appleResponse.identityToken!,
      });

      setLoading(false);

      if (res && res.success && res.data) {
        console.log('✅ Apple OAuth register successful');
        setUser(res.data);

        navigation.navigate('FillProfile', {
          profileData: {
            nickname: res.data?.nickname || '',
            username: username || savedAppleIdUsername || '',
            birthdate: res.data?.birthdate ?? '',
            gender: res.data?.gender ?? '',
            profile_photo: res.data?.profile_photo ?? '',
          },
        });
      } else {
        console.log('❌ Apple OAuth register failed - invalid response');
        showErrorToast('Unable to register right now');
      }
    } catch (error) {
      console.log('❌ Apple OAuth register error:', error);
      // @ts-ignore
      const errorMessage = error?.response?.data?.error || 'Unable to register right now';

      setLoading(false);
      showErrorToast(errorMessage);
    }
  }

  useFocusEffect(
    useCallback(() => {
      const handleAppStateChange = (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active' && referralCodeFromStorage && referralCode != referralCodeFromStorage) {
          setReferralCode(referralCodeFromStorage)
        }
      };
  
      const subscription = AppState.addEventListener('change', handleAppStateChange);
  
      return () => {
        subscription.remove();
      };
    }, [referralCode, referralCodeFromStorage, setReferralCode])
  );

  return (
    <>
      {loading && <LoadingModal />}
      <TouchableOpacity
        testID="apple-sign-in-button"
        onPress={handleAppleIDPress}
        className="w-14 h-14 rounded-full items-center justify-center bg-dm-tertiary mx-3"
        activeOpacity={0.6}
        disabled={loading}
      >
        <AppleIcon width={24} height={24} fill="white" />
      </TouchableOpacity>
    </>
  );
}

export default AppleSignInButton;
