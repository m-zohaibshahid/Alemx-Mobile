import axios from 'axios';
import LoadingModal from 'components/modals/loading';
import SocialButton from 'components/social-button';
import React, { useState } from 'react';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import FBAccessToken from 'react-native-fbsdk-next/lib/typescript/src/FBAccessToken';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';
import { showErrorToast } from 'lib/utils/toast';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';
import { BASE_URL } from '@env';
import { setUserCredentials } from 'lib/utils/user';
import { UserConfig } from 'services/user/config';
const FacebookButton = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const setUser = useUser(state => state.setUser);
  const navigation =
    useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();

  const loginWithFacebook = async () => {
    setIsLoading(true);
    try {
      const result = await LoginManager.logInWithPermissions([
        'public_profile',
        'email',
      ]);
      if (result.isCancelled) {
        console.log('Авторизация отменена');
        setIsLoading(false);
        return;
      }

      const data: FBAccessToken | null =
        await AccessToken.getCurrentAccessToken();
      if (!data) {
        console.log('Не удалось получить токен');
        setIsLoading(false);
        return;
      }

      if (authType === 'register') {
        if (!data) {
          showErrorToast('Can not use Facebook Sign in now');
          return;
        }
        await facebookRegister(data.userID, data.accessToken);
      }
      if (authType === 'login') {
        if (!data) {
          showErrorToast('Can not use Facebook Sign in now');
          return;
        }
        await facebookLogin(data.userID, data.accessToken);
      }
    } catch (error) {
      showErrorToast('Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const facebookRegister = async (user_id: string, access_token: string) => {
    try {
      const response = await axios.post<any>(
        `${BASE_URL}${UserConfig.oauthRegister}`,
        {
          provider: 'facebook',
          user_id: user_id,
        },
        {
          headers: {
            'f-access-token': access_token,
          },
        },
      );

      const res = response.data;
      const newAccessToken = response.headers?.['x-token'];

      if (newAccessToken) {
        setUserCredentials({
          access_token: newAccessToken,
        });
      }

      if (res && res.success && res.data) {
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
      }

      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error('Axios error:', error.response?.data || error.message);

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
      } else {
        console.error('Unknown error:', error);
        showErrorToast('An unexpected error occurred. Please try again.');
      }
      return null;
    }
  };

  const facebookLogin = async (user_id: string, access_token: string) => {
    try {
      const response = await axios.post<any>(
        `${BASE_URL}${UserConfig.oauthLogin}`,
        {
          provider: 'facebook',
          user_id: user_id,
        },
        {
          headers: {
            'f-access-token': access_token,
          },
        },
      );

      const res = response.data;
      const newAccessToken = response.headers?.['x-token'];

      if (newAccessToken) {
        setUserCredentials({
          access_token: newAccessToken,
        });
      }

      if (res && res.data && res.success) {
        setUser(res.data);

        // Check KYC status after successful login
        try {
          await fetchKycStatus();
        } catch (kycError) {
          console.error('❌ Error checking KYC status after Facebook login:', kycError);
        }
      } else {
        showErrorToast('Unable to login right now');
      }
    } catch (error: any) {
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
  };

  return (
    <>
      {isLoading && <LoadingModal />}
      <SocialButton
        onPress={loginWithFacebook}
        iconClassName="w-6 h-6"
        source={require('assets/images/facebook.png')}
      />
    </>
  );
};

export default FacebookButton;
