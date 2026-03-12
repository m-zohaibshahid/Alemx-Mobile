import React, { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import OTPResend from 'components/otp-resend';
import Title from 'components/typography/title';
import { showErrorToast } from 'lib/utils/toast';
import OTPInput from 'components/form/otp-input';
import { otpCodeSchema } from 'lib/validations/otp';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { codeArrayDefaultValues } from 'lib/utils/otp';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type { OTPFormData } from 'types/form/otp';
import type { ChangeEmailStackScreenProps } from 'types/navigation';

function OTPOldEmailScreen({
  navigation,
}: ChangeEmailStackScreenProps<'OldEmailOTP'>) {
  const user = useUser(state => state.user);
  const [isSendingOTP, setIsSendingOTP] = useState(false);

  const { watch, setFocus, control } = useForm<OTPFormData>({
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
  const hasEmptyCodeField = codeArrayData?.some(
    field => field?.code?.trim() == '',
  );

  function handleFocusNext(index: number) {
    if (index === 0) {
      Keyboard.dismiss();
    } else {
      setFocus(`codeArray.${index - 1}.code`);
    }
  }

  function handleContinue() {
    const code = codeArrayData.map(i => i.code).join('');

    navigation.navigate('AddNewEmail', {
      old_identity_otp_code: code,
    });
  }

  async function handleResendOTP() {
    setIsSendingOTP(true);

    try {
      await sendOTP({
        identity: user?.email!,
        purpose: 'CHANGE_IDENTITY_OLD',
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
    <SafeAreaView className="flex-1">
      {isSendingOTP && <LoadingModal />}
      <KeyboardAvoid>
        <View className="items-center justify-center mt-10">
          <StyledFastImage
            className="h-[26px] w-[95px]"
            source={require('assets/images/logo-primary.webp')}
          />
          <StyledFastImage
            className="h-[430px] w-[422px] absolute top-[130px] left-[30px]"
            source={require('assets/images/Xbg.png')}
          />
        </View>
        <Title className="text-center mt-10 mb-3">OTP Verification</Title>
        <TextSecondary className="text-center">
          {`Enter 4-digit code that we sent to ${user?.email || 'your email'}`}
        </TextSecondary>
        <View className="flex-row justify-center space-x-[18px] my-5">
          {fields.map((field, index) => (
            <View className="flex" key={field.id}>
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
        <View className="flex-1">
          <Button
            disabled={hasEmptyCodeField}
            className="mt-3 w-[300px] self-center"
            onPress={handleContinue}>
            Continue
          </Button>
        </View>
        <OTPResend
          handleResend={handleResendOTP}
          className="pb-10 pt-4 items-center"
          disabled={isSendingOTP}
        />
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default OTPOldEmailScreen;
