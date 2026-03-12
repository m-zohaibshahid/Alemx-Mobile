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
import {
  verifyEmail,
  resendEmail,
  startKyc,
} from '@app/wallet/WalletApi';
import { OtpInput } from 'react-native-otp-entry';
import { ActivityIndicator } from 'react-native';

type EmailVerificationRouteParams = {
  email?: string;
  // Modes:
  // - 'email' (default): verify email + start KYC
  // - 'transactionTransfer': verify email, then send intraledger transfer
  mode?: 'email' | 'transactionTransfer';
  transferPayload?: {
    receiver_user_id: string;
    currency: string;
    amount: string;
    memo?: string;
  };
  transferSummary?: {
    receiverName?: string;
    currency?: string;
    amount?: string;
    memo?: string;
  };
};

export const EmailVerificationScreen: FC = () => {
  const navigation = useNavigation<NavigationProp<WalletParamList>>();
  const { navigate } = navigation;
  const route = useRoute();
  const { colors } = useAppTheme();
  const { showError, showSuccess } = useAppToast();
  const [otpValue, setOtpValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializingKyc, setIsInitializingKyc] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const otpInputRef = useRef<any>(null);

  const params = (route.params || {}) as EmailVerificationRouteParams;
  const mode = params.mode ?? 'email';
  const email = params.email || 'your email';

  const handleVerify = useCallback(async (code: string) => {
    if (code.length !== 6 || isLoading || isInitializingKyc) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Transaction transfer mode: verify email OTP, then send transfer
      if (mode === 'transactionTransfer' && params.transferPayload) {
        const verifyResp = await verifyEmail({ verificationId: code });

        if (verifyResp?.success === false) {
          const errMsg =
            verifyResp?.message ||
            'Invalid verification code. Please try again.';
          setErrorMessage(errMsg);
          showError(errMsg);
          otpInputRef.current?.clear();
          return;
        }
        return;
      }

      // Default email verification + KYC flow
      const response = await verifyEmail({
        verificationId: code,
      });

      console.log('✅ ~ verifyEmail ~ response:', response);

      if (response?.success !== false) {
        showSuccess('Email verified successfully');
        setIsLoading(false);
        setIsInitializingKyc(true);

        // Call startKyc API to get token for Sumsub SDK
        try {
          console.log('🚀 ~ startKyc ~ calling with tier: 1');
          const kycResponse = await startKyc({ tier: 1 });
          console.log('✅ ~ startKyc ~ response:', kycResponse);

          // Extract token from response (adjust based on actual API response structure)
          const token = kycResponse?.token || kycResponse?.accessToken || kycResponse?.data?.token || kycResponse?.data?.accessToken;

          if (token && typeof token === 'string') {
            // Navigate to KYC screen with token
            navigate(WalletRoute.KYC, { token: token as string });
          } else {
            console.error('❌ No token found in startKyc response:', kycResponse);
            const errorMsg = 'Failed to initialize KYC. Please try again.';
            setErrorMessage(errorMsg);
            showError(errorMsg);
            otpInputRef.current?.clear();
          }
        } catch (kycError: any) {
          console.error('❌ Error starting KYC:', {
            error: kycError,
            message: kycError?.message,
            response: kycError?.response,
            status: kycError?.response?.status,
            data: kycError?.response?.data,
          });

          let errorMsg = 'Failed to initialize KYC. Please try again.';

          if (kycError?.response?.data) {
            const errorData = kycError.response.data;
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
          } else if (kycError?.message) {
            errorMsg = kycError.message;
          }

          setErrorMessage(errorMsg);
          showError(errorMsg);
          otpInputRef.current?.clear();
        } finally {
          setIsInitializingKyc(false);
        }
      } else {
        const errorMsg = response?.message || 'Invalid verification code. Please try again.';
        setErrorMessage(errorMsg);
        showError(errorMsg);
        otpInputRef.current?.clear();
      }
    } catch (error: any) {
      console.error('❌ Error verifying email:', {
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
  }, [isLoading, isInitializingKyc, navigate, showError, showSuccess, mode, params.transferPayload]);

  const handleResendCode = useCallback(async () => {
    if (isResending || isLoading || isInitializingKyc) return;

    setIsResending(true);
    setErrorMessage(null);

    try {
      // For both modes we can reuse resendEmail – backend will re-send OTP
      const response = await resendEmail({});

      if (response?.success !== false) {
        showSuccess('Verification code resent successfully');
        otpInputRef.current?.clear();
        otpInputRef.current?.focus();
      } else {
        const errorMsg = response?.message || 'Failed to resend code. Please try again.';
        setErrorMessage(errorMsg);
        showError(errorMsg);
      }
    } catch (error: any) {
      console.error('❌ Error resending email:', {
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
  }, [isResending, isLoading, isInitializingKyc, showError, showSuccess]);

  return (
    <AppScreen
      title={mode === 'transactionTransfer' ? 'Confirm transfer' : 'Verify your email'}
      withHeader>
      <AppView flex={1} paddingTop={40}>
        <AppText
          textStyle="semi_bold_26_40"
          color={colors.white}
          textAlign="center"
          marginBottom={12}>
          OTP Verification
        </AppText>
        {mode === 'transactionTransfer' ? (
          <AppText
            textStyle="regular_16_20"
            color={colors.inputLabelColor}
            textAlign="center"
            marginBottom={40}
            paddingHorizontal={20}
          >
            Enter the 6-digit code we sent to your email to confirm this
            transaction.
          </AppText>
        ) : (
          <AppText
            textStyle="regular_16_20"
            color={colors.inputLabelColor}
            textAlign="center"
            marginBottom={40}
            paddingHorizontal={20}
          >
            Enter the 6-digit code we sent to {email}
          </AppText>
        )}

        <AppView marginBottom={30}>
          <OtpInput
            ref={otpInputRef}
            numberOfDigits={6}
            onTextChange={(text) => setOtpValue(text)}
            onFilled={(text) => {
              if (!isLoading && !isInitializingKyc) {
                setTimeout(() => {
                  handleVerify(text);
                }, 300);
              }
            }}
            autoFocus={!isLoading && !isInitializingKyc}
            type="numeric"
            disabled={isLoading || isInitializingKyc}
            theme={{
              containerStyle: {
                gap: 10,
                opacity: isLoading || isInitializingKyc ? 0.5 : 1,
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

        {(isLoading || isInitializingKyc) && (
          <AppView alignItems="center" marginTop={20} gap={12}>
            <ActivityIndicator size="large" color="#E94057" />
            <AppText
              textStyle="regular_14_20"
              color={colors.inputLabelColor}>
              {isLoading ? 'Verifying code...' : 'Initializing KYC verification...'}
            </AppText>
          </AppView>
        )}

      </AppView>
    </AppScreen>
  );
};

