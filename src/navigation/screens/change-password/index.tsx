import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import { sendOTP } from 'services/otp';
import useToggle from 'hooks/useToggle';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import { changePasswordSchema } from 'lib/validations/change-password';
import useCheckCurrentPassword from 'services/user/use-check-current-password';
import type { ChangePasswordStackScreenProps } from 'types/navigation';
import type { ChangePasswordFormData } from 'types/form/change-password';
import EyeIcon from 'assets/svgs/eye.svg';
import { ScrollView } from 'react-native-gesture-handler';
import ScreenHeader from 'components/screen-header';

function ChangePasswordScreen({
  navigation
}: ChangePasswordStackScreenProps<'Password'>) {
  const user = useUser(state => state.user);

  const { mutate: checkCurrentPassword, isPending: isCheckingCurrentPassword } =
    useCheckCurrentPassword();

  const [newSecureText, toggleNewSecureText] = useToggle(true);
  const [confirmSecureText, toggleConfirmSecureText] = useToggle(true);
  const [currentSecureText, toggleCurrentSecureText] = useToggle(true);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema)
  });

  console.log('errors: ' + JSON.stringify(errors, null, 2));

  function handleForgotPassword() {
    //@ts-ignore
    navigation.navigate('ChangePasswordStack', {
      screen: 'ForgotPassword'
    });
  }

  async function handleContinue(data: ChangePasswordFormData) {
    if (data.current_password === data.new_password) {
      showErrorToast('The password cannot be the same');
      return;
    }

    if (data.new_password !== data.password_confirm) {
      showErrorToast('Passwords does not match');
      return;
    }

    checkCurrentPassword(data.current_password, {
      onSuccess: async () => {
        try {
          await sendOTP({
            identity: user?.email!,
            purpose: 'CHANGE_PASSWORD',
            user_id: user?.user_id!
          });

          navigation.navigate('OTP', {
            email: user?.email!,
            new_password: data.new_password,
            current_password: data.current_password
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
      },
      onError: err => {
        // @ts-ignore
        const errorMessage = err?.response?.data?.error;

        showErrorToast(errorMessage);
      }
    });
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      {isCheckingCurrentPassword && <LoadingModal />}
      <ScreenHeader
        title='Change Password'
        customHandle={() => navigation.goBack()}
        rightElement={<View className='w-10' />}
      />
      <View className='items-center mt-8'>
        <Text className='font-inter text-xs font-medium text-gray-5 text-center max-w-[288px]'>
          Lorem ipsum dolor sit amet, sea simul facilisis vituperata ea, mea
          eirmod prompta invenire te.
        </Text>
      </View>
      <ScrollView className='mx-5 mt-16'>
        <View className='flex-row items-center justify-between mb-2'>
          <Text className='font-inter text-sm font-normal text-gray-5'>
            Current password
          </Text>
          <TouchableOpacity onPress={handleForgotPassword}>
            <Text className='font-inter text-sm font-normal text-red'>
              I forgot current password
            </Text>
          </TouchableOpacity>
        </View>
        <TextInput
          name='current_password'
          control={control}
          endIcon={
            <IconButton className='w-10 pr-2' onPress={toggleCurrentSecureText}>
              <EyeIcon />
            </IconButton>
          }
          error={errors.current_password}
          placeholder='Current password'
          secureTextEntry={currentSecureText}
          wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2 mb-4'
        />
        <TextInput
          name='new_password'
          control={control}
          endIcon={
            <IconButton className='w-10 pr-2' onPress={toggleNewSecureText}>
              <EyeIcon />
            </IconButton>
          }
          error={errors.new_password}
          placeholder='New password'
          secureTextEntry={newSecureText}
          label='New password'
          labelClassName='font-inter text-sm font-normal text-gray-5'
          wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2 mb-4'
        />
        <TextInput
          name='password_confirm'
          control={control}
          endIcon={
            <IconButton className='w-10 pr-2' onPress={toggleConfirmSecureText}>
              <EyeIcon />
            </IconButton>
          }
          error={errors.password_confirm}
          placeholder='Confirm new password'
          secureTextEntry={confirmSecureText}
          label='Confirm new password'
          labelClassName='font-inter text-sm font-normal text-gray-5'
          wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
        />
      </ScrollView>
      <TouchableOpacity
        className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9'
        onPress={handleSubmit(handleContinue)}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          UPDATE
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
        onPress={() => navigation.goBack()}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          Cancel
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default ChangePasswordScreen;
