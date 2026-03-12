import React, { useCallback, useState } from 'react';
import {
  View,
  AppState,
  Keyboard,
  Platform,
  ScrollView,
  AppStateStatus,
  TouchableOpacity,
  KeyboardAvoidingView,
  TouchableWithoutFeedback
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from 'lib/colors';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import useToggle from 'hooks/useToggle';
import { register, validateVoucher } from 'services/user';
import AuthFooter from 'components/auth-footer';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import { StorageConfig } from 'lib/config/storage';
import { secureStorage } from 'lib/storage/secure';
import LoadingModal from 'components/modals/loading';
import { clearUserCredentials } from 'lib/utils/user';
import { signUpSchema, signUpSchemaRequired } from 'lib/validations/sign-up';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextTertiary from 'components/typography/text-tertiary';
import TextSecondary from 'components/typography/text-secondary';
import SocialLoginContainer from 'components/social-login-container';
import type { AuthStackScreenProps } from 'types/navigation';
import type { SignUpFormData } from 'types/form/sign-up';
import EmailIcon from 'assets/svgs/email.svg';
import LockIcon from 'assets/svgs/lock.svg';
import EyeIcon from 'assets/svgs/eye.svg';
import ShareIcon from 'assets/svgs/share-p.svg';
import useAppConfig from 'store/useAppConfig';

function SignUpScreen({ navigation }: AuthStackScreenProps<'SignUp'>) {
  const [secureText, toggleSecureText] = useToggle(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const referralCode = secureStorage.getString(StorageConfig.installReferrer);
  const { configs } = useAppConfig();
  const {
    control,
    setValue,
    getValues,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<SignUpFormData>({
    resolver: zodResolver(configs?.voucherRequired ? signUpSchemaRequired : signUpSchema),
    defaultValues: {
      referral_code: ''
    }
  });

  console.log("configs------->", configs);

  function handleLoginPress() {
    navigation.navigate('Login');
  }

  async function onSubmit({ email, password, referral_code, voucher_code }: SignUpFormData) {
    setIsSubmitting(true);
    clearUserCredentials();

    try {
      const voucher = await validateVoucher(voucher_code);

      if (!voucher.valid) {
        showErrorToast('Voucher is not valid.');
        setIsSubmitting(false);
        return;
      }

      const reqData = {
        password,
        identity: email,
        referral_code: '',
        voucher_code: voucher_code.toUpperCase(),
      };

      const registerData = await register(reqData);

      await sendOTP({
        identity: email,
        purpose: 'VERIFY_IDENTITY',
        user_id: registerData.user_id,
        contact_type: 'email',
      });

      setIsSubmitting(false);

      navigation.navigate('OTP', {
        email,
        user_id: registerData.user_id,
      });
    } catch (err: any) {
      setIsSubmitting(false);

      const error = err?.response?.data?.detail || err?.detail;

      if (typeof error === 'string') {
        showErrorToast(error);
      } else if (Array.isArray(error)) {
        showErrorToast(error.map((e) => e.msg).join(', '));
      } else {
        showErrorToast('Something went wrong. Please try again.');
      }
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (referralCode) {
        setValue('referral_code', referralCode);
      }
    }, [referralCode, setValue])
  );

  useFocusEffect(
    useCallback(() => {
      const handleAppStateChange = (nextAppState: AppStateStatus) => {
        const referralCodeFromStorage = secureStorage.getString(
          StorageConfig.installReferrer
        );

        if (
          nextAppState === 'active' &&
          getValues('referral_code') !== referralCodeFromStorage
        ) {
          setValue('referral_code', referralCodeFromStorage);
        }
      };

      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange
      );

      return () => {
        subscription.remove();
      };
    }, [setValue, getValues])
  );

  return (
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoidingView
        className='flex-1'
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center'
            }}
            showsVerticalScrollIndicator={false}>
            <View className='items-center justify-center mt-10'>
              <StyledFastImage
                className='h-[26px] w-[95px]'
                source={require('assets/images/logo-primary.webp')}
              />
            </View>
            <Title className='text-center mt-10 mb-3'>Create Account</Title>
            <TextSecondary className='text-center mx-16 mb-10'>
              Sign up now and start exploring how your attention will be paid
            </TextSecondary>
            <SocialLoginContainer authType='register' />
            <View className='flex-row items-center mt-8 mx-10'>
              <View className='flex-1 w-full h-[1px] bg-black' />

              {/* TODO:---- Sign up text */}

              {/* <TextTertiary className='font-int-medium text-center mx-3 bottom-0.5'>
                or sign up with email
              </TextTertiary> */}
              <View className='flex-1 w-full h-[1px] bg-black' />
            </View>
            <View className='mx-5 mt-10'>
              <TextInput
                control={control}
                name='email'
                startIcon={<EmailIcon />}
                error={errors.email}
                placeholder='Enter email'
                autoCapitalize='none'
                keyboardType='email-address'
              />
              <TextInput
                control={control}
                name='password'
                startIcon={<LockIcon color='#cdd0db33' />}
                endIcon={
                  <IconButton className='w-10 pr-2' onPress={toggleSecureText}>
                    <EyeIcon />
                  </IconButton>
                }
                error={errors.password}
                placeholder='Enter password'
                secureTextEntry={secureText}
                autoCapitalize='none'
              />
              <TextInput
                control={control}
                name='voucher_code'
                placeholder='Enter voucher code'
                error={errors.voucher_code}
                startIcon={<ShareIcon stroke={COLORS.gray30} />}
              />

              {/* TODO: Referal code */}
              {/* <TextInput
                control={control}
                name='referral_code'
                error={errors.referral_code}
                placeholder='Enter referral code'
                startIcon={<ShareIcon stroke={COLORS.gray30} />}
              /> */}

              <Button
                className='mt-3'
                disabled={!isValid}
                onPress={handleSubmit(onSubmit)}>
                Continue with email
              </Button>
            </View>
            <View
              className='flex-row items-center justify-center mt-10'>
              <TextSecondary className='text-base mr-1'>
                Already have an account?
              </TextSecondary>
              <TouchableOpacity
                onPress={handleLoginPress} >
                <TextSecondary className='text-base text-primary'>
                  Log in
                </TextSecondary>
              </TouchableOpacity>
            </View>
            <AuthFooter />
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default SignUpScreen;