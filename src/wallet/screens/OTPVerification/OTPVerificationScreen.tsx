import React, { FC, useState, useCallback, useRef } from 'react';
import {
  AppScreen,
  AppView,
  AppText,
  AppTouchable
} from '@app/wallet/common/components';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppTheme } from '@app/wallet/common/theme';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { verifyMobile, resendSms, confirmStrigaTransactionApi, resendStrigaTransactionOtpApi } from '@app/wallet/WalletApi';
import { OtpInput } from 'react-native-otp-entry';
import { ActivityIndicator } from 'react-native';

type OTPVerificationRouteParams = {
  phoneNumber?: string;
  countryCode?: string;
  email?: string;
  challenge_id?: string;
  transactionType?: 'transfer' | 'mobile';
  transferSummary?: {
    receiverName?: string;
    currency?: string;
    amount?: string;
    memo?: string;
  };
};

export const OTPVerificationScreen: FC = () => {
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const route = useRoute();
  const { colors } = useAppTheme();
  const { showError, showSuccess } = useAppToast();
  const [otpValue, setOtpValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const otpInputRef = useRef<any>(null);

  const params = (route.params || {}) as OTPVerificationRouteParams;
  const phoneNumber = params.phoneNumber || '333 333 3333';
  const countryCode = params.countryCode || '+39';
  const displayPhone = `${countryCode} ${phoneNumber}`;
  const challengeId = params.challenge_id;
  const transactionType = params.transactionType || 'mobile';

  const handleVerify = useCallback(async (code: string) => {
    if (code.length !== 6 || isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      let response;

      if (transactionType === 'transfer' && challengeId) {
        // Transaction confirmation flow
        response = await confirmStrigaTransactionApi({
          challenge_id: challengeId,
          verification_code: code
        });

        console.log('✅ ~ confirmStrigaTransactionApi ~ response:', response);

        if (response?.success !== false) {
          showSuccess('Transaction confirmed successfully');
          // Navigate back to wallet
          navigate(WalletRoute.Wallet);
        } else {
          const errorMsg = response?.message || 'Invalid verification code. Please try again.';
          setErrorMessage(errorMsg);
          showError(errorMsg);
          otpInputRef.current?.clear();
        }
      } else {
        // Mobile verification flow (original)
        response = await verifyMobile({
          verificationCode: code,
        });

        console.log('✅ ~ verifyMobile ~ response:', response);

        if (response?.success !== false) {
          showSuccess('Phone number verified successfully');
          // Navigate to EmailVerificationScreen with email
          navigate(WalletRoute.EmailVerification, {
            email: params.email || ''
          });
        } else {
          const errorMsg = response?.message || 'Invalid verification code. Please try again.';
          setErrorMessage(errorMsg);
          showError(errorMsg);
          otpInputRef.current?.clear();
        }
      }
    } catch (error: any) {
      console.error('❌ Error verifying OTP:', {
        error,
        message: error?.message,
        response: error?.response,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      let errorMsg = 'Invalid verification code. Please try again.';

      if (error?.response?.data) {
        const errorData = error.response.data;
        if (errorData.message) {
          errorMsg = errorData.message;
        } else if (errorData.error) {
          errorMsg = errorData.error;
        } else if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (typeof errorData === 'string') {
          errorMsg = errorData;
        } else if (Array.isArray(errorData)) {
          errorMsg = errorData.map((err: any) =>
            err.message || err.msg || JSON.stringify(err)
          ).join(', ');
        }
      } else if (error?.message) {
        errorMsg = error.message;
      }

      setErrorMessage(errorMsg);
      showError(errorMsg);
      otpInputRef.current?.clear();
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, navigate, showError, showSuccess, params.email, transactionType, challengeId]);

  const handleResendCode = useCallback(async () => {
    if (isResending || isLoading) return;

    setIsResending(true);
    setErrorMessage(null);

    try {
      let response;

      if (transactionType === 'transfer' && challengeId) {
        // Resend transaction OTP
        response = await resendStrigaTransactionOtpApi({
          challenge_id: challengeId
        });
      } else {
        // Resend mobile SMS
        response = await resendSms({});
      }

      if (response?.success !== false) {
        showSuccess('Verification code resent successfully');
        otpInputRef.current?.clear();
        otpInputRef.current?.focus();
        
        // Update challenge_id if new one is returned
        if (transactionType === 'transfer' && response?.challenge_id) {
          // Note: We can't update route params directly, but the new challenge_id 
          // should work with the same flow
        }
      } else {
        const errorMsg = response?.message || 'Failed to resend code. Please try again.';
        setErrorMessage(errorMsg);
        showError(errorMsg);
      }
    } catch (error: any) {
      console.error('❌ Error resending OTP:', {
        error,
        message: error?.message,
        response: error?.response,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      let errorMsg = 'Failed to resend code. Please try again.';

      if (error?.response?.data) {
        const errorData = error.response.data;
        if (errorData.message) {
          errorMsg = errorData.message;
        } else if (errorData.error) {
          errorMsg = errorData.error;
        } else if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (typeof errorData === 'string') {
          errorMsg = errorData;
        }
      } else if (error?.message) {
        errorMsg = error.message;
      }

      setErrorMessage(errorMsg);
      showError(errorMsg);
    } finally {
      setIsResending(false);
    }
  }, [isResending, isLoading, showError, showSuccess, transactionType, challengeId]);

  return (
    <AppScreen title="Verify your phone number" withHeader>
      <AppView flex={1} paddingTop={40}>
        <AppText
          textStyle="semi_bold_26_40"
          color={colors.white}
          textAlign="center"
          marginBottom={12}>
          OTP Verification
        </AppText>
        <AppText
          textStyle="regular_16_20"
          color={colors.inputLabelColor}
          textAlign="center"
          marginBottom={40}
          paddingHorizontal={20}>
          Enter the 6-digit code we sent to {displayPhone}
        </AppText>

        <AppView marginBottom={30}>
          <OtpInput
            ref={otpInputRef}
            numberOfDigits={6}
            onTextChange={(text) => setOtpValue(text)}
            onFilled={(text) => {
              if (!isLoading) {
                setTimeout(() => {
                  handleVerify(text);
                }, 300);
              }
            }}
            autoFocus={!isLoading}
            type="numeric"
            disabled={isLoading}
            theme={{
              containerStyle: {
                gap: 10,
                opacity: isLoading ? 0.5 : 1,
              },
              pinCodeContainerStyle: {
                width: 50,
                height: 50,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: colors.inputItemColor,
                backgroundColor: 'transparent',
              },
              pinCodeTextStyle: {
                fontSize: 24,
                fontWeight: '600',
                color: colors.white,
              },
              focusStickStyle: {
                backgroundColor: '#2968c2',
                width: 2,
              },
              focusedPinCodeContainerStyle: {
                borderColor: '#2968c2',
              },
              filledPinCodeContainerStyle: {
                borderColor: colors.inputItemColor,
              },
              disabledPinCodeContainerStyle: {
                opacity: 0.5,
              },
            }}
            focusColor="#2968c2"
            blurOnFilled={false}
          />
        </AppView>

        {errorMessage && (
          <AppView 
            marginBottom={20} 
            paddingHorizontal={20}
            paddingVertical={12}
            borderRadius={8}
            backgroundColor={colors.inputItemColor}
            opacity={0.8}>
            <AppText
              textStyle="regular_14_20"
              color="#E94057"
              textAlign="center">
              {errorMessage}
            </AppText>
          </AppView>
        )}

        <AppView alignItems="center" marginBottom={40}>
          <AppView flexDirection="row" alignItems="center">
            <AppText
              textStyle="regular_15_20"
              color={colors.inputLabelColor}
              marginRight={4}>
              Didn't receive the code?
            </AppText>
            <AppTouchable onPress={handleResendCode} disabled={isResending}>
              <AppText
                textStyle="regular_15_20"
                color={isResending ? colors.inputLabelColor : "#E94057"}>
                {isResending ? 'Sending...' : 'Send again'}
              </AppText>
            </AppTouchable>
          </AppView>
        </AppView>

        {isLoading && (
          <AppView alignItems="center" marginTop={20} gap={12}>
            <ActivityIndicator size="large" color="#E94057" />
            <AppText
              textStyle="regular_14_20"
              color={colors.inputLabelColor}>
              Verifying code...
            </AppText>
          </AppView>
        )}

      </AppView>
    </AppScreen>
  );
};
