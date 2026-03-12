import React, { useState } from 'react';
import { Keyboard, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import OTPResend from 'components/otp-resend';
import { changeIdentity } from 'services/user';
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
import type { User } from 'types/base/User';
import type { OTPFormData } from 'types/form/otp';
import type { ChangeEmailStackScreenProps } from 'types/navigation';


function OTPNewEmailScreen({ navigation, route }: ChangeEmailStackScreenProps<'NewEmailOTP'>) {
  const new_identity = route.params.new_identity;
  const old_identity_otp_code = route.params.old_identity_otp_code;
  
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [isSendingOTP, setIsSendingOTP] = useState(false);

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
      const res = await changeIdentity({
        new_identity,
        old_identity_otp_code,
        new_identity_otp_code: code,
      });

      if (res.success && res.data.new_identity) {
        Toast.show({
          type: 'success',
          text1: 'Successfully changed the email',
        });

        setUser({
          ...user as User,
          email: res.data.new_identity,
          id: res.data.user_id,
        });

        navigation.navigate('Profile');
      } else {
        showErrorToast();
      }

    } catch (err: any) {
       const errorData = err?.response?.data;
       const errorMessage = errorData?.error;
       const errorDetail = errorData?.message || errorMessage;

       if (errorMessage === 'OTPNotFound') {
         showErrorToast('OTP code not found or expired. Please request a new code.');
       } else if (typeof errorDetail === 'string') {
         showErrorToast(errorDetail);
       } else if (errorData?.message && errorData?.expire) {
         const errorMessage = getLeftDateFromSeconds(errorData?.expire);
         showErrorToast(`${errorData?.message}, ${errorMessage}`);
       } else {
         showErrorToast('Failed to verify OTP. Please try again.');
       }
    }
  }

  async function handleResendOTP() {
    setIsSendingOTP(true);

    try {
      await sendOTP({
        identity: new_identity,
        purpose: 'CHANGE_IDENTITY_NEW',
        user_id: user?.user_id!,
      });

      setIsSendingOTP(false);
    } catch (err) {
      setIsSendingOTP(false);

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
      {(isSubmitting || isSendingOTP) && <LoadingModal />}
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
          {`Enter 4-digit code that we sent to ${new_identity || 'your email'}`}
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
          handleResend={handleResendOTP}
          className='pb-10 pt-4 items-center'
          disabled={isSubmitting || isSendingOTP}
        />
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default OTPNewEmailScreen;
