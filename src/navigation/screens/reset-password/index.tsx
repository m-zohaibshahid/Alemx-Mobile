import React from 'react';
import { View } from 'react-native';
import { useForm } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import { resetPassword } from 'services/user';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import { ResetPasswordFormData } from 'types/form/reset-password';
import { resetPasswordSchema } from 'lib/validations/reset-password';
import type { AuthStackScreenProps } from 'types/navigation';
import EyeIcon from 'assets/svgs/eye.svg';
import LockIcon from 'assets/svgs/lock.svg';

function ResetPasswordScreen({
  navigation,
  route,
}: AuthStackScreenProps<'ResetPassword'>) {
  const reset_token = route.params.reset_token;
  const user_id = route.params.user_id;

  const [secureText, toggleSecureText] = useToggle(false);
  const [secureTextTwo, toggleSecureTextTwo] = useToggle(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  async function handleConfirm({
    new_password,
    password_confirm,
  }: ResetPasswordFormData) {
    if (new_password != password_confirm) {
      Toast.show({
        type: 'error',
        text1: 'Passwords does not match',
      });

      return;
    }

    try {
      const res = await resetPassword({
        new_password,
        reset_token,
        user_id,
      });

      if (res) {
        navigation.push('Login');
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      
      // Handle different types of errors
      let errorMessage = 'Failed to change password. Please try again.';
      
      if (error.response?.data?.error) {
        if (error.response.data.error === 'PasswordMatch') {
          errorMessage = 'Please try other password';
        }
        else if (error.response.data.error.includes('same') || error.response.data.error.includes('current') || error.response.data.error.includes('new')) {
          errorMessage = 'Please try other password';
        } else {
          errorMessage = error.response.data.error;
        }
      } else if (error.response?.data?.message) {
        if (error.response.data.message.includes('same') || error.response.data.message.includes('current') || error.response.data.message.includes('new')) {
          errorMessage = 'Please try other password';
        } else {
          errorMessage = error.response.data.message;
        }
      } else if (error.message) {
        // Handle generic error messages
        if (error.message.includes('Network Error') || error.message.includes('timeout')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('Failed to change password')) {
          errorMessage = 'Failed to change password. Please try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      showErrorToast(errorMessage);
    } finally {
      // setIsLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1">
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className="items-center justify-center mt-10">
          <StyledFastImage
            className="h-[26px] w-[95px]"
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className="text-center mt-10 mb-3">New Password</Title>
        <TextSecondary className="text-center mb-5">
          Set your new password
        </TextSecondary>
        <View className="mx-5">
          <TextInput
            control={control}
            name="new_password"
            startIcon={<LockIcon color="#cdd0db33" />}
            endIcon={
              <IconButton className="w-10 pr-2" onPress={toggleSecureText}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.new_password}
            placeholder="Your new password"
            secureTextEntry={secureText}
          />
          <TextInput
            control={control}
            name="password_confirm"
            startIcon={<LockIcon color="#cdd0db33" />}
            endIcon={
              <IconButton className="w-10 pr-2" onPress={toggleSecureTextTwo}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.password_confirm}
            placeholder="Confirm your new password"
            secureTextEntry={secureTextTwo}
          />
          <Button
            className="mt-3"
            disabled={!isValid}
            onPress={handleSubmit(handleConfirm)}>
            Confirm
          </Button>
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default ResetPasswordScreen;
