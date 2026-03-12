import React, { useState } from 'react';
import { View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import Title from 'components/typography/title';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import { changeIdentitySchema } from 'lib/validations/change-identity';
import type { ChangeIdentityFormData } from 'types/form/change-email';
import type { ChangeEmailStackScreenProps } from 'types/navigation';


function AddNewEmailScreen({ navigation, route }: ChangeEmailStackScreenProps<'AddNewEmail'>) {
  const user = useUser(state => state.user);
  const old_identity_otp_code = route.params.old_identity_otp_code;

  const [isSendingOTP, setIsSendingOTP] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<ChangeIdentityFormData>({
    resolver: zodResolver(changeIdentitySchema),
  });

  async function handleContinue({ new_identity }: ChangeIdentityFormData) {
    if (new_identity == user?.email) {
      showErrorToast('Email already in use');

      return;
    }

    setIsSendingOTP(true);

    try {
      await sendOTP({
        identity: new_identity,
        purpose: 'CHANGE_IDENTITY_NEW',
        user_id: user?.user_id!,
      });

      setIsSendingOTP(false);

      navigation.navigate('NewEmailOTP', {
        new_identity,
        old_identity_otp_code,
      });
    } catch (err) {
      setIsSendingOTP(false);

      // @ts-ignore
      const error = err?.response?.data?.error;

      if (typeof error === 'string') {
        const errorMessage = error === 'IdentityIsInUse' ? 'Email already is in use for another account' : error;
        showErrorToast(errorMessage);
      }
 
      if (error?.message && error?.expire) {
        const errorMessage = getLeftDateFromSeconds(error?.expire);
        showErrorToast(`${error?.message}, ${errorMessage}`);
      }
    }
  }

  return (
    <SafeAreaView className='flex-1'>
      {isSendingOTP && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>
          New Email
        </Title>
        <TextSecondary className='text-center mx-10'>
          Add your new email. We will send you a OTP code
        </TextSecondary>
        <View className='flex-1 mx-5 mt-10'>
          <TextInput
            name='new_identity'
            control={control}
            placeholder='Email'
            autoCapitalize='none'
            error={errors.new_identity}
          />
          <Button
            disabled={!isValid}
            className='mt-3'
            onPress={handleSubmit(handleContinue)}
          >
            Continue
          </Button>
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default AddNewEmailScreen;
