import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  statusCodes,
  GoogleSignin,
} from '@react-native-google-signin/google-signin';
import type { User } from '@react-native-google-signin/google-signin';
import { WEB_CLIENT_ID } from '@env';

import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import { secureStorage } from 'lib/storage/secure';
import { StorageConfig } from 'lib/config/storage';
import SocialButton from 'components/social-button';
import LoadingModal from 'components/modals/loading';
import { oauthLogin, oauthRegister } from 'services/user';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';
import type { RootStackScreenProps } from 'types/navigation';


interface Props {
  authType: 'login' | 'register';
}

function GoogleButton({ authType }: Props) {
  const navigation = useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();
  const setUser = useUser(state => state.setUser);

  const referralCodeFromStorage = secureStorage.getString(StorageConfig.installReferrer);
  const [referralCode, setReferralCode] = useState(referralCodeFromStorage);

  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const response = await GoogleSignin.signIn();

      // Handle both new and old API response formats
      const userInfo = 'data' in response ? response.data : response;

      if (!userInfo || !userInfo.idToken) {
        showErrorToast('Can not use Google Sign in now');
        return;
      }

      console.log('✅ Google Sign-In successful, user:', userInfo.user.email);

      setLoading(true);

      if (authType === 'login') {
        await googleLogin(userInfo);
      }

      if (authType === 'register') {
        await googleRegister(userInfo);
      }

    } catch (error: any) {
      setLoading(false);

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        console.log('Google sign-in cancelled by user');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        console.log('Google sign-in already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        showErrorToast('Play services not available or outdated');
      } else {
        console.log('Google sign-in error:', error);
        showErrorToast('Failed to sign in with Google');
      }
    }
  }

  async function googleRegister(userInfo: User | null) {
    if (!userInfo) return;

    try {
      const data = {
        email: userInfo.user.email,
        phone: '',
        photo: userInfo.user.photo ?? '',
        provider: 'google',
        user_id: userInfo.user.id,
        username: userInfo.user.name ?? '',
        referral_code: referralCode || '',
      } as const;

      console.log('📤 Sending Google OAuth register request...');
      console.log('User ID:', userInfo.user.id);
      console.log('Email:', userInfo.user.email);

      const res = await oauthRegister({
        data,
        idToken: userInfo.idToken!,
      });

      setLoading(false);

      if (res && res.success && res.data) {
        console.log('✅ Google OAuth register successful');
        setUser(res.data);

        navigation.navigate('FillProfile', {
          profileData: {
            nickname: res.data?.nickname ?? '',
            username: res.data?.username ?? '',
            birthdate: res.data?.birthdate ?? '',
            gender: res.data?.gender ?? '',
            profile_photo: res.data?.profile_photo ?? '',
          },
        });
      } else {
        console.log('❌ Google OAuth register failed - invalid response');
        showErrorToast('Unable to register right now');
      }

    } catch (error: any) {
      setLoading(false);

      console.log('❌ Google OAuth register error:', error);
      console.log('Error response:', error?.response?.data);

      // Handle different types of errors
      let errorMessage = 'Unable to register right now.';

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

      showErrorToast(errorMessage);
    }
  }

  async function googleLogin(userInfo: User | null) {
    if (!userInfo) return;

    try {
      const data = {
        provider: 'google',
        user_id: userInfo.user.id,
      } as const;

      console.log('📤 Sending Google OAuth login request...');
      console.log('User ID:', userInfo.user.id);

      const res = await oauthLogin({
        data,
        idToken: userInfo.idToken!,
      });

      setLoading(false);

      if (res && res.data && res.success) {
        console.log('✅ Google OAuth login successful');
        setUser(res.data);
        
        // Check KYC status after successful login
        try {
          await fetchKycStatus();
        } catch (kycError) {
          console.error('❌ Error checking KYC status after Google login:', kycError);
        }
      } else {
        console.log('❌ Google OAuth login failed - invalid response');
        showErrorToast('Unable to login right now');
      }
    } catch (error: any) {
      setLoading(false);

      console.log('❌ Google OAuth login error:', error);
      console.log('Error response:', error?.response?.data);

      // Handle different types of errors
      let errorMessage = 'Unable to login right now.';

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

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: WEB_CLIENT_ID,
    });
  }, []);

  return (
    <>
      {loading && <LoadingModal />}
      <SocialButton
        onPress={handleGoogleSignIn}
        // className='mx-3'
        iconClassName='w-12 h-12'
        source={require('assets/images/google.png')}
        disabled={loading}
        activeOpacity={0.6}
      />
    </>
  );
}

export default GoogleButton;
