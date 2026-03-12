import React, { useEffect } from 'react';
import { Keyboard, View, BackHandler } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  checkResetPassword,
  verifyResetPassword,
} from 'services/user';
import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import OTPResend from 'components/otp-resend';
import Title from 'components/typography/title';
import OTPInput from 'components/form/otp-input';
import { showErrorToast } from 'lib/utils/toast';
import { otpCodeSchema } from 'lib/validations/otp';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { codeArrayDefaultValues } from 'lib/utils/otp';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import { useAuthNavigation } from 'hooks/useAuthNavigation';
import type { OTPFormData } from 'types/form/otp';
import type { AuthStackScreenProps } from 'types/navigation';


function OTPResetPasswordScreen({ navigation, route }: AuthStackScreenProps<'OTPResetPassword'>) {
  const user_id = route.params.user_id;
  const identity = route.params.identity;
  const [resendingCode, toggleResendingCode] = useToggle(false);

  // Use navigation hook for back button handling
  const { handleBack } = useAuthNavigation({ 
    navigation, 
    logPrefix: 'OTPResetPassword' 
  });

  const {
    watch,
    setFocus,
    control,
    formState: { isSubmitting }
  } = useForm<OTPFormData>({
    resolver: zodResolver(otpCodeSchema),
    defaultValues: {
      codeArray: codeArrayDefaultValues,
    },
  });

  const { fields } = useFieldArray({
    name: 'codeArray',
    control,
  });

  const codeArrayData = watch('codeArray');
  const hasEmptyCodeField = codeArrayData?.some(field => field?.code?.trim() == '');

  function handleFocusNext(index: number) {
    if (index === 0) {
      Keyboard.dismiss();
    } else {
      setFocus(`codeArray.${index - 1}.code`);
    }
  }

  async function handleConfirm() {
    const code = codeArrayData.map(i => i.code).join('');

    try {
      const res = await verifyResetPassword({ otp_code: code, user_id, identity })
      const reset_token = res?.data?.reset_token;

      if (reset_token) {
        navigation.navigate('ResetPassword', {
          reset_token,
          user_id,
        });
      } else {
        showErrorToast('Invalid OTP code. Please try again.');
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      
      // Handle different types of errors
      const errorData = error?.response?.data;
      const errorMessage = errorData?.error;
      const errorDetail = errorData?.message || errorMessage;
      
      let message = 'Invalid OTP code. Please try again.';
      
      if (errorMessage === 'OTPNotFound') {
        message = 'OTP code not found or expired. Please request a new code.';
      } else if (errorDetail) {
        message = typeof errorDetail === 'string' ? errorDetail : message;
      }
      
      showErrorToast(message);
    }
  }

  async function handleResendOTP() {
    toggleResendingCode();

    try {
      await checkResetPassword({ identity })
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
    } finally {
      toggleResendingCode();
    }
  }

  // Handle hardware back button (Android)
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      console.log('[OTPResetPassword] Hardware back button pressed');
      handleBack();
      return true; // Prevent default back behavior
    });

    return () => {
      backHandler.remove();
    };
  }, [handleBack]);

  return (
    <SafeAreaView className='flex-1'>
      {(isSubmitting || resendingCode) && <LoadingModal />}
      <KeyboardAvoid>
        {/* Back Button Header */}
        <View className='flex-row items-center justify-between px-4 pt-4 pb-2'>
          <IconButton
            onPress={handleBack}
            className='w-10 h-10 bg-white-alpha rounded-full p-2'>
            <BackIcon width={20} height={20} />
          </IconButton>
        </View>
        
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>
          OTP Verification
        </Title>
        <TextSecondary className='text-center mx-2'>
          {`Enter 4-digit code that we sent to ${identity || 'your email'}`}
        </TextSecondary>
        <View className='flex-row justify-center space-x-[18px] my-5'>
          {fields.map((field, index) => (
            <View className='flex' key={field.id}>
              <OTPInput
                error={false}
                control={control}
                name={`codeArray.${index}.code`}
                focusNext={() => setFocus(`codeArray.${index + 1}.code`)}
                focusPrevious={() => handleFocusNext(index)}
              />
            </View>
          ))}
        </View>
        <View className='flex-1 mx-4'>
          <Button
            disabled={hasEmptyCodeField}
            className='mt-3 w-[300px] self-center'
            onPress={handleConfirm}
          >
            Confirm
          </Button>
        </View>
        <OTPResend
          disabled={isSubmitting || resendingCode}
          handleResend={handleResendOTP}
          className='pb-10 pt-4 items-center'
        />
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default OTPResetPasswordScreen;
