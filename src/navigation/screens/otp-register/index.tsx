import React, { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import type { CompositeScreenProps } from '@react-navigation/native';

import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import OTPResend from 'components/otp-resend';
import Title from 'components/typography/title';
import OTPInput from 'components/form/otp-input';
import { showErrorToast } from 'lib/utils/toast';
import { getProfile, verify } from 'services/user';
import { setUserCredentials, getAccessToken } from 'lib/utils/user';
import { navigationRef } from 'lib/utils/navigation';
import { otpCodeSchema } from 'lib/validations/otp';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { codeArrayDefaultValues } from 'lib/utils/otp';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type {
  AuthStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import type { OTPFormData } from 'types/form/otp';

type OTPScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'OTP'>,
  RootStackScreenProps<'AuthStack'>
>;

function RegisterOTPScreen({ navigation, route }: OTPScreenProps) {
  const email = route?.params?.email;
  const user_id = route?.params?.user_id;
  const setUser = useUser(state => state.setUser);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const {
    watch,
    setFocus,
    control,
    formState: { isSubmitting }
  } = useForm<OTPFormData>({
    resolver: zodResolver(otpCodeSchema),
    defaultValues: {
      codeArray: codeArrayDefaultValues
    }
  });

  const { fields } = useFieldArray({
    name: 'codeArray',
    control
  });

  const codeArrayData = watch('codeArray');
  const hasEmptyCodeField = codeArrayData?.some(
    field => field?.code?.trim() == ''
  );

  function handleFocusNext(index: number) {
    if (index === 0) {
      Keyboard.dismiss();
    } else {
      setFocus(`codeArray.${index - 1}.code`);
    }
  }

  async function handleConfirm() {
    const code = codeArrayData.map(i => i.code).join('');

    // Set loading state when button is clicked
    setIsLoading(true);
    setHasError(false);

    try {
      const data = await verify({
        user_id,
        email_otp_code: code
      });

      if (data.access_token && data.refresh_token) {
        // Set credentials first
        setUserCredentials({
          access_token: data.access_token,
          refresh_token: data.refresh_token
        });

        // Verify token is set (MMKV is synchronous, so it should be immediate)
        const token = getAccessToken();
        if (!token) {
          console.error('❌ Token was not set properly after setUserCredentials');
          showErrorToast('Authentication error. Please try again.');
          return;
        }

        let profileData = {
          nickname: '',
          username: '',
          birthdate: '',
          gender: '',
          profile_photo: ''
        };

        // Try to fetch profile, but don't block registration if it fails
        // New users might not have a profile yet, which can cause 500 errors
        try {
          const userResponse = await getProfile();

          if (userResponse.success && userResponse.data) {
            setUser(userResponse.data);
            
            // Update profile data if available
            profileData = {
              nickname: userResponse?.data?.nickname || '',
              username: userResponse?.data?.username || '',
              birthdate: userResponse?.data?.birthdate || '',
              gender: userResponse?.data?.gender || '',
              profile_photo: userResponse?.data?.profile_photo || ''
            };
          } else {
            // User exists but profile data is incomplete, still set minimal user data
            setUser(userResponse?.data || null);
          }
        } catch (profileError: any) {
          // If getProfile fails (especially 500 for new users), create a minimal user object
          const errorStatus = profileError?.response?.status;
          const errorData = profileError?.response?.data;
          
          // For new user registration, 500 error is expected if profile doesn't exist yet
          // Only log as warning, not error, to reduce noise
          if (errorStatus === 500) {
            console.log('ℹ️ Profile not available yet (new user registration) - this is expected');
          } else {
            console.warn('⚠️ Profile fetch failed:', {
              status: errorStatus,
              error: errorData?.error,
              message: errorData?.message
            });
          }
          
          // Create minimal user object with user_id so RootContainer recognizes we have a user
          // This allows the navigation to FillProfile to work
          const minimalUser = {
            user_id: user_id!,
            email: email || '',
            account_status: 'inactive' as const
          };
          setUser(minimalUser as any);
          
          // Don't show error toast for 500 errors during registration (expected for new users)
          // Only show for other errors
          if (errorStatus && errorStatus !== 500) {
            showErrorToast('Profile information could not be loaded. Please fill in your details.');
          }
        }

        // Reset navigation stack to FillProfile after setting user
        // This ensures we navigate to the RootStack level, not AuthStack
        if (navigationRef.isReady()) {
          navigationRef.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [
                {
                  name: 'FillProfile',
                  params: { profileData }
                }
              ]
            })
          );
        } else {
          // Fallback: navigate normally if navigationRef not ready
          // RootContainer will handle showing FillProfile once user is set
          console.log('⚠️ Navigation ref not ready, RootContainer will handle navigation');
        }
      } else {
        showErrorToast('We can not sign in you now, check later please');
      }
    } catch (error: any) {
      const errorData = error?.response?.data;
      const errorMessage = errorData?.error;
      const errorDetail = errorData?.message || errorMessage;
      const statusCode = error?.response?.status;
      
      console.error('❌ OTP verification error:', {
        status: statusCode,
        error: errorMessage,
        message: errorDetail,
        fullError: error
      });
      
      if (errorMessage === 'OTPNotFound') {
        setHasError(true);
        showErrorToast('OTP code not found or expired. Please request a new code.');
      } else if (statusCode === 500) {
        // Internal Server Error - might be a backend issue
        setHasError(true);
        showErrorToast('Server error occurred. Please try again or request a new code.');
      } else {
        setHasError(true);
        const message = typeof errorDetail === 'string' && errorDetail
          ? errorDetail 
          : errorMessage || 'Invalid OTP code. Please try again.';
        showErrorToast(message);
      }
    } finally {
      // Always hide loader when done
      setIsLoading(false);
    }
  }

  async function handleResendOTP() {
    try {
      await sendOTP({
        user_id,
        identity: email,
        purpose: 'VERIFY_IDENTITY'
      });
    } catch (err) {
      // @ts-ignore
      const error = err?.response?.data?.error;

      if (typeof error === 'string') {
        showErrorToast(error);
      }

      if (error?.message && error?.expire) {
        const errorMessage = getLeftDateFromSeconds(error?.expire);
        showErrorToast(`${error?.message}, ${errorMessage}`);
      }
    }
  }

  return (
    <SafeAreaView className='flex-1 bg-[#131420]'>
      {(isSubmitting || isLoading) && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>OTP Verification</Title>
        <TextSecondary className='text-center mx-16 mb-10 mt-0.5'>
          {`Enter 4-digit code that we sent to ${email || 'your email'}`}
        </TextSecondary>
        <View className='flex-row justify-center items-center gap-x-4 mb-5 relative '>
          {hasError && (
            <View className='absolute top-[-30px] left-0 right-0 justify-center items-center w-full'>
              <View className='bg-orange-500 w-[100px] px-1 rounded-full'>
                <TextSecondary className='text-center text-white font-int-medium text-[12px]'>
                  Wrong code
                </TextSecondary>
              </View>
            </View>
          )}
          {fields.map((field, index) => (
            <View className={`flex`} key={field.id}>
              <OTPInput
                error={hasError}
                control={control}
                name={`codeArray.${index}.code`}
                focusNext={() => setFocus(`codeArray.${index + 1}.code`)}
                focusPrevious={() => handleFocusNext(index)}
              />
            </View>
          ))}
        </View>
        <View className='flex-1'>
          <Button
            onPress={handleConfirm}
            className='mt-3 w-[300px] self-center'
            disabled={hasEmptyCodeField || isSubmitting || isLoading}>
            Confirm
          </Button>
        </View>
        <OTPResend
          disabled={isSubmitting || isLoading}
          handleResend={handleResendOTP}
          className='pb-10 pt-4 items-center'
        />
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default RegisterOTPScreen;
