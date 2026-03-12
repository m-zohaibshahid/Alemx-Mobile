import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import IconButton from 'components/icon-button';
import TextInput from 'components/form/text-input';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { changePasswordSchema } from 'lib/validations/change-password';
import useCheckCurrentPassword from 'services/user/use-check-current-password';
import type { ChangePasswordStackScreenProps } from 'types/navigation';
import type { ChangePasswordFormData } from 'types/form/change-password';
import ScreenHeader from 'components/screen-header';

import EyeIcon from 'assets/svgs/eye.svg';

function ForgotPasswordScreen({
  navigation,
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
    formState: { errors, isValid },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      {isCheckingCurrentPassword && <LoadingModal />}
      <KeyboardAvoid>
        <ScreenHeader
          title="Set New Password"
          customHandle={() => navigation.goBack()}
          rightElement={<View className="w-[32px]" />}
          st="flex-row justify-between"
          textStyles="text-center"
        />
        <View className="items-center mt-8">
          <Text className="font-inter text-xs font-medium text-gray-5 text-center max-w-[288px]">
            Lorem ipsum dolor sit amet, sea simul facilisis vituperata ea, mea
            eirmod prompta invenire te.
          </Text>
        </View>
        <ScrollView className="mx-5 mt-16">
          <TextInput
            name="new_password"
            control={control}
            endIcon={
              <IconButton className="w-10 pr-2" onPress={toggleNewSecureText}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.new_password}
            placeholder="New password"
            secureTextEntry={newSecureText}
            label="New password"
            labelClassName="font-inter text-sm font-normal text-gray-5"
            wrapperClassName="rounded-lg h-[48px] bg-primary-bg border-gray-2 mb-4"
          />
          <TextInput
            name="password_confirm"
            control={control}
            endIcon={
              <IconButton
                className="w-10 pr-2"
                onPress={toggleConfirmSecureText}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.password_confirm}
            placeholder="Confirm new password"
            secureTextEntry={confirmSecureText}
            label="Confirm new password"
            labelClassName="font-inter text-sm font-normal text-gray-5"
            wrapperClassName="rounded-lg h-[48px] bg-primary-bg border-gray-2"
          />
        </ScrollView>
        <TouchableOpacity className="bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9">
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            SET PASSWORD
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="rounded-lg justify-center items-center h-[49px] mx-4 mt-2"
          onPress={() => navigation.goBack()}>
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            Cancel
          </Text>
        </TouchableOpacity>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default ForgotPasswordScreen;
