import { FC, useEffect, useState, useCallback } from 'react';
import { AppScreen, AppView, AppText } from '@app/walletFeature/wallet/common/components';
import { AppButton } from '@app/walletFeature/wallet/common/components/AppButton/AppButton';
import { useNavigation } from '@react-navigation/native';
import { ActivityIndicator } from 'react-native';
import SNSMobileSDK from '@sumsub/react-native-mobilesdk-module';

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
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sdkStatus, setSdkStatus] = useState<string>('');

  const goBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const getAccessToken = useCallback(async (): Promise<string> => {
    return 'YOUR_ACCESS_TOKEN_HERE';
  }, []);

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
        setError('Please configure your Sumsub access token. Contact your backend team to generate a valid token.');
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
              goBack();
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
          goBack();
        } else if (result.status === 'Pending') {
          setError('Your verification is being reviewed. Please check back later.');
        }
      } else {
        const errorMessage = result.errorMsg || 'Verification could not be completed';
        setError(errorMessage);
      }
    } catch (err) {
      console.error('KYC SDK Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to launch KYC verification');
    } finally {
      setIsLoading(false);
    }
  }, [getAccessToken, tokenExpirationHandler, goBack]);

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
            <AppButton
              title="Retry"
              onPress={handleRetry}
              width={183}
            />
            <AppButton
              title="Go Back"
              onPress={goBack}
              width={183}
            />
          </AppView>
        ) : (
          <AppView alignItems="center" gap={20}>
            <AppText
              textStyle="regular_16_20"
              textAlign="center"
            >
              {sdkStatus ? `Status: ${sdkStatus}` : 'Initializing KYC verification...'}
            </AppText>
            <ActivityIndicator size="large" />
          </AppView>
        )}
      </AppView>
    </AppScreen>
  );
};
