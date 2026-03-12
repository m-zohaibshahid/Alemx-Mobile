import { FC, useEffect, useState, useCallback } from 'react';
import { AppScreen, AppView, AppText } from '@app/wallet/common/components';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import { ActivityIndicator } from 'react-native';
import SNSMobileSDK from '@sumsub/react-native-mobilesdk-module';
import useUser from 'store/user';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { kycStatus } from '@app/wallet/WalletApi';

type SumsubResult = {
  success: boolean;
  status: string;
  errorType?: string;
  errorMsg?: string;
};

type SumsubEvent = {
  eventType: string;
  payload: Record<string, unknown>;
};

export const KYCScreen: FC = () => {
  const { navigate, goBack } = useNavigation<NavigationProp<WalletParamList>>();
  const route = useRoute();
  const updateUserField = useUser(state => state.updateUserField);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sdkStatus, setSdkStatus] = useState<string>('');

  const routeParams = (route.params || {}) as { token?: string };
  const accessTokenFromRoute = routeParams.token;

  const handleKycStatusCheck = useCallback(async () => {
    try {
      console.log('🔍 Checking KYC status from API...');
      const kycStatusResponse = await kycStatus();
      console.log('✅ KYC status response:', kycStatusResponse);
      
      if (kycStatusResponse?.success && kycStatusResponse?.status) {
        // Update user field with status
        updateUserField('kyc_status', kycStatusResponse.status);
        console.log('✅ KYC status updated in user store:', kycStatusResponse.status);
      }
      
      return kycStatusResponse;
    } catch (error: any) {
      console.error('❌ Error checking KYC status:', error);
      // Don't throw - allow navigation even if status check fails
      return null;
    }
  }, [updateUserField]);

  const handleGoBack = useCallback(async (kycApproved?: boolean) => {
    if (kycApproved) {
      // After Sumsub success, check KYC status from API
      await handleKycStatusCheck();
      updateUserField('kyc_status', 'approved');
      navigate(WalletRoute.Wallet);
    } else {
      goBack();
    }
  }, [navigate, goBack, updateUserField, handleKycStatusCheck]);

  const getAccessToken = useCallback(async (): Promise<string> => {
    if (accessTokenFromRoute) {
      console.log('✅ Using token from startKyc API response');
      return accessTokenFromRoute;
    }
    console.warn('⚠️ No token from route params, using fallback token');
    return '_act-sbx-jwt-eyJhbGciOiJub25lIn0.eyJqdGkiOiJfYWN0LXNieC04ZWEzYTc4Yy00Y2E5LTQwMTQtOTg4Ni03ODQ2OTUzNTlmZWQtdjIiLCJ1cmwiOiJodHRwczovL2FwaS5zdW1zdWIuY29tIn0.-v2';
  }, [accessTokenFromRoute]);

  const tokenExpirationHandler = useCallback(async () => {
    const newToken = await getAccessToken();
    return newToken;
  }, [getAccessToken]);

  const launchSumsubSDK = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const accessToken = await getAccessToken();

      if (!accessToken || accessToken === 'YOUR_ACCESS_TOKEN_HERE') {
        setError('Please configure your Sumsub access token.');
        setIsLoading(false);
        return;
      }

      const snsMobileSDK = SNSMobileSDK.init(accessToken, tokenExpirationHandler)
        .withHandlers({
          onStatusChanged: (event: { prevStatus: string; newStatus: string }) => {
            console.log('Sumsub SDK Status Changed:', event);
            setSdkStatus(event.newStatus);

            if (event.newStatus === 'Approved') {
              console.log('KYC verification approved');
              // Call handleGoBack which will check KYC status API
              handleGoBack(true);
            } else if (event.newStatus === 'FinallyRejected') {
              setError('Verification was rejected. Please contact support.');
            } else if (event.newStatus === 'TemporarilyDeclined') {
              setError('Verification temporarily declined. Please try again later.');
            }
          },
          onEvent: (event: SumsubEvent) => {
            console.log('Sumsub SDK Event:', JSON.stringify(event));
          },
        })
        .withLocale('en')
        .withDebug(true)
        .build();

      const result: SumsubResult = await snsMobileSDK.launch();

      console.log('Sumsub SDK Result:', result);

      if (result.success) {
        if (result.status === 'Approved') {
          // Call handleGoBack which will check KYC status API
          handleGoBack(true);
        } else if (result.status === 'Pending') {
          setError('Your verification is being reviewed. Please check back later.');
        }
      } else {
        let errorMessage = 'Verification could not be completed';
        if (typeof result.errorMsg === 'string') {
          errorMessage = result.errorMsg;
        } else if (result.errorMsg && typeof result.errorMsg === 'object') {
          errorMessage = (result.errorMsg as { message?: string }).message || errorMessage;
        }
        setError(errorMessage);
      }
    } catch (err) {
      console.error('KYC SDK Error:', err);
      let errorMessage = 'Failed to launch KYC verification';
      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (err && typeof err === 'object') {
        const errorObj = err as { message?: string; code?: string };
        errorMessage = errorObj.message || errorMessage;
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [getAccessToken, tokenExpirationHandler, handleGoBack]);

  useEffect(() => {
    launchSumsubSDK();
  }, [launchSumsubSDK]);

  const handleRetry = useCallback(() => {
    setError(null);
    launchSumsubSDK();
  }, [launchSumsubSDK]);

  return (
    <AppScreen title="Activate Your Wallet" noScroll isLoading={isLoading}>
      <AppView flex={1} alignItems="center" justifyContent="center" paddingHorizontal={20}>
        {error ? (
          <AppView alignItems="center" gap={20}>
            <AppText
              textStyle="regular_16_20"
              textAlign="center"
            >
              {error}
            </AppText>
          </AppView>
        ) : (
          <AppView alignItems="center" gap={20}>
            <AppText
              textStyle="regular_16_20"
              textAlign="center"
            >
              {sdkStatus ? `Status: ${sdkStatus}` : 'Initializing KYC verification...'}
            </AppText>
            <ActivityIndicator size="large" color="#E94057" />
          </AppView>
        )}
      </AppView>
    </AppScreen>
  );
}
