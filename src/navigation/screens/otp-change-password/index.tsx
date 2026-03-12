import React from 'react';
import { Keyboard, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import { sendOTP } from 'services/otp';
import Button from 'components/button';
import OTPResend from 'components/otp-resend';
import { changePassword } from 'services/user';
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
import type { OTPFormData } from 'types/form/otp';
import type { ChangePasswordStackScreenProps } from 'types/navigation';


function OTPChangePasswordScreen({ navigation, route }: ChangePasswordStackScreenProps<'OTP'>) {
  const email = route.params?.email;
  const new_password = route.params?.new_password;
  const current_password = route.params?.current_password;

  const user = useUser(state => state.user);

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
      await changePassword({
        otp_code: code,
        new_password,
        current_password,
      })

      Toast.show({
        type: 'success',
        text1: 'Successfully changed the password',
      });

      navigation.navigate('Profile');
    } catch (error: any) {
      const errorData = error?.response?.data;
      const errorMessage = errorData?.error;
      const errorDetail = errorData?.message || errorMessage;
      
      let message = 'Failed to change password. Please try again.';
      
      if (errorMessage === 'OTPNotFound') {
        message = 'OTP code not found or expired. Please request a new code.';
      } else if (errorDetail) {
        message = typeof errorDetail === 'string' ? errorDetail : message;
      }

      showErrorToast(message);
    }
  }

  async function handleResendOTP() {
    try {
      await sendOTP({
        identity: user?.email!,
        purpose: 'CHANGE_PASSWORD',
        user_id: user?.user_id!,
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
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>
          OTP Verification
        </Title>
        <TextSecondary className='text-center'>
          {`Enter 4-digit code that we sent to ${email || user?.email || 'your email'}`}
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
        <View className='flex-1'>
          <Button
            disabled={hasEmptyCodeField}
            className='mt-3 w-[300px] self-center'
            onPress={handleConfirm}
          >
            Confirm
          </Button>
        </View>
        <OTPResend
          disabled={isSubmitting}
          handleResend={handleResendOTP}
          className='pb-10 pt-4 items-center'
        />
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default OTPChangePasswordScreen;