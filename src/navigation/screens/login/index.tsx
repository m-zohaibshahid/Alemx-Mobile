import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useForm } from 'react-hook-form';
// import { useMMKVBoolean } from 'react-native-mmkv';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';

import useUser from 'store/user';
import { login } from 'services/user';
import Button from 'components/button';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';
import useToggle from 'hooks/useToggle';
import IconButton from 'components/icon-button';
import TextButton from 'components/text-button';
import AuthFooter from 'components/auth-footer';
import Title from 'components/typography/title';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
// import { StorageConfig } from 'lib/config/storage';
import { loginSchema } from 'lib/validations/login';
import LoadingModal from 'components/modals/loading';
import { clearUserCredentials } from 'lib/utils/user';
import KeyboardAvoid from 'components/keyboard-avoid';
import StyledFastImage from 'components/styled/fast-image';
import TextTertiary from 'components/typography/text-tertiary';
import TextSecondary from 'components/typography/text-secondary';
import SocialLoginContainer from 'components/social-login-container';
import type { LoginFormData } from 'types/form/login';
import type {
  AuthStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import EyeIcon from 'assets/svgs/eye.svg';
import LockIcon from 'assets/svgs/lock.svg';
import EmailIcon from 'assets/svgs/email.svg';

type ScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'Login'>,
  RootStackScreenProps<'AuthStack'>
>;

function LoginScreen({ navigation }: ScreenProps) {
  const setUser = useUser(state => state.setUser);
  const [secureText, toggleSecureText] = useToggle(true);
  const [isSubmitting, toggleIsSubmitting] = useToggle(false);
  const [apiError, setApiError] = React.useState<string | null>(null);
  // const [faceEnrolled] = useMMKVBoolean(StorageConfig.faceEnrolled);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid, isDirty }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange', // Додаємо режим валідації
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const watchedValues = watch();

  function handleCreatePress() {
    navigation.navigate('SignUp');
  }

  async function handleLogin({ email, password }: LoginFormData) {
    clearUserCredentials();
    setApiError(null); // Clear any previous API errors
    toggleIsSubmitting();

    try {
      const res = await login({
        password: password.trim(),
        identity: email.trim()
      });

      toggleIsSubmitting();

      if (res && res.data && res.success) {
        setUser(res.data);

        // Check KYC status after successful login
        // This ensures we have the latest KYC status even if user logged in on another device
        try {
          await fetchKycStatus();
        } catch (kycError) {
          // Don't block login if KYC status check fails
          console.error('❌ Error checking KYC status after login:', kycError);
        }

        navigation.navigate('BottomTabs', {
          screen: 'HomeStack',
          params: {
            screen: 'Home'
          }
        });

        // if (faceEnrolled) {
        //   navigation.dispatch(
        //     CommonActions.reset({
        //       index: 1,
        //       routes: [
        //         {
        //           name: 'BottomTabs',
        //           state: {
        //             index: 0,
        //             routes: [
        //               {
        //                 name: 'HomeStack',
        //                 state: {
        //                   index: 0,
        //                   routes: [
        //                     { name: 'Home' },
        //                   ],
        //                 },
        //               },
        //             ],
        //           },
        //         },
        //       ],
        //     })
        //   );
        // } else {
        //   navigation.dispatch(
        //     CommonActions.reset({
        //       index: 0,
        //       routes: [
        //         {
        //           name: 'FaceEnrollment',
        //           params: {
        //             navigateTo: 'Home',
        //           },
        //         },
        //       ],
        //     })
        //   );
        // }
      }
    } catch (error: any) {
      toggleIsSubmitting();
      console.log('error', JSON.stringify(error, null, 2));

      // Handle different types of errors
      let errorMessage = 'Login failed. Please try again.';

      if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        errorMessage = 'Please check your internet connection and try again.';
      } else if (error?.message?.includes('Network Error') || error?.message?.includes('timeout')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (error?.message) {
        errorMessage = error.message;
      }

      setApiError(errorMessage); // Set API error to show orange border
      showErrorToast(errorMessage);
    }
  }

  function handleForgotPasswordPress() {
    navigation.navigate('CheckResetPassword');
  }
  const handleBiometricLoginSuccess = (token: string) => {
    clearUserCredentials();
    toggleIsSubmitting();
  };

  return (
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingVertical: 20
        }}>
        <View className='items-center justify-center'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>Welcome Back</Title>
        <TextTertiary className='text-center mx-16 mb-10 text-[#FFFFFF99]'>
          Welcome back! We've missed you.
        </TextTertiary>
        <SocialLoginContainer authType='login' />
        <View className='flex-row items-center mt-8 mx-10'>

          {/* TODO:---- Login text */}

          {/* <View className='flex-1 w-full h-[1px] bg-[#FFFFFF1A]' />
          <TextTertiary className='font-int-medium text-center mx-3 bottom-0.5'>
          or log in with
          </TextTertiary>
          <View className='flex-1 w-full h-[1px] bg-black' /> */}
        </View>
        <View className='mx-5 mt-10'>
          <TextInput
            control={control}
            name='email'
            startIcon={<EmailIcon />}
            apiError={apiError}
            placeholder='Enter your email'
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
            apiError={apiError}
            placeholder='Enter your password'
            secureTextEntry={secureText}
            autoCapitalize='none'
          />
          <View className='self-end mb-5'>
            <TextButton onPress={handleForgotPasswordPress}>
              Forgot password?
            </TextButton>
          </View>
          <Button
            onPress={handleSubmit(handleLogin)}
            disabled={
              !watchedValues.email ||
              !watchedValues.password ||
              watchedValues.email.length < 3 ||
              watchedValues.password.length < 5 ||
              !watchedValues.email.includes('@')
            }
            style={{
              backgroundColor: !watchedValues.email ||
                !watchedValues.password ||
                watchedValues.email.length < 3 ||
                watchedValues.password.length < 5 ||
                !watchedValues.email.includes('@')
                ? '#FFFFFF0D'
                : '#D6334E'
            }}>
            Login
          </Button>
          {/* <BiometricLoginButton onLoginSuccess={() => {}} /> */}
          <View
            className='flex-row items-center justify-center mt-10'>
            <TextSecondary className='text-base font-int-medium mr-1' style={{ color: 'white' }}>
              Don't have an account?
            </TextSecondary>
            <TouchableOpacity onPress={handleCreatePress}>
              <TextSecondary className='text-base font-int-medium text-primary'>
                Create one
              </TextSecondary>
            </TouchableOpacity>
          </View>
          <AuthFooter />
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default LoginScreen;
// import React from 'react';
// import { TouchableOpacity, View } from 'react-native';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { CompositeScreenProps } from '@react-navigation/native';

// import useUser from 'store/user';
// import { login } from 'services/user'; // BIOMETRIC_INTEGRATION: Додаємо новий сервіс
// import Button from 'components/button';
// import useToggle from 'hooks/useToggle';
// import IconButton from 'components/icon-button';
// import TextButton from 'components/text-button';
// import AuthFooter from 'components/auth-footer';
// import Title from 'components/typography/title';
// import { showErrorToast } from 'lib/utils/toast';
// import TextInput from 'components/form/text-input';
// import { loginSchema } from 'lib/validations/login';
// import LoadingModal from 'components/modals/loading';
// import { clearUserCredentials } from 'lib/utils/user';
// import KeyboardAvoid from 'components/keyboard-avoid';
// import StyledFastImage from 'components/styled/fast-image';
// import TextTertiary from 'components/typography/text-tertiary';
// import TextSecondary from 'components/typography/text-secondary';
// import SocialLoginContainer from 'components/social-login-container';
// import type { LoginFormData } from 'types/form/login';
// import type {
//   AuthStackScreenProps,
//   RootStackScreenProps
// } from 'types/navigation';
// import EyeIcon from 'assets/svgs/eye.svg';
// import LockIcon from 'assets/svgs/lock.svg';
// import EmailIcon from 'assets/svgs/email.svg';

// // BIOMETRIC_INTEGRATION: Імпортуємо наш новий компонент
// import BiometricLoginButton from './btn/biometrigs-btn';

// type ScreenProps = CompositeScreenProps<
//   AuthStackScreenProps<'Login'>,
//   RootStackScreenProps<'AuthStack'>
// >;

// function LoginScreen({ navigation }: ScreenProps) {
//   const setUser = useUser(state => state.setUser);
//   const [secureText, toggleSecureText] = useToggle(true);
//   const [isSubmitting, toggleIsSubmitting] = useToggle(false);

//   const {
//     control,
//     handleSubmit,
//     formState: { errors, isValid }
//   } = useForm<LoginFormData>({
//     resolver: zodResolver(loginSchema)
//   });

//   function handleCreatePress() {
//     navigation.navigate('SignUp');
//   }

//   // BIOMETRIC_INTEGRATION: Створюємо нову функцію для входу за токеном
//   async function handleBiometricLoginSuccess(token: string) {
//     toggleIsSubmitting();
//     try {
//       // Припускаємо, що у вас є endpoint для входу за збереженим токеном
//       // Якщо такого немає, вам потрібно буде зберегти email користувача
//       // і відправляти його разом з токеном, або реалізувати логіку на бекенді.
//       // Я додам уявну функцію `loginWithToken`.
//       const res = await loginWithToken(token);

//       if (res && res.data && res.success) {
//         setUser(res.data);
//         // навігація на головний екран (можна винести в окрему функцію)
//         navigation.navigate('BottomTabs', {
//           screen: 'HomeStack',
//           params: { screen: 'Home' }
//         });
//       }
//     } catch (error) {
//       // @ts-ignore
//       const errorMessage =
//         error?.response?.data?.error ?? error?.response?.message;
//       showErrorToast(errorMessage);
//       // Якщо токен недійсний, можливо, його варто видалити з Keychain
//       await clearUserCredentials();
//     } finally {
//       toggleIsSubmitting();
//     }
//   }

//   async function handleLogin({ email, password }: LoginFormData) {
//     clearUserCredentials();
//     toggleIsSubmitting();

//     try {
//       const res = await login({
//         password,
//         identity: email
//       });

//       if (res && res.data && res.success) {
//         setUser(res.data);

//         // Тут ваша логіка навігації після звичайного входу
//         // Я залишу її як є, але її можна об'єднати з логікою вище.
//         navigation.navigate('BottomTabs', {
//           screen: 'HomeStack',
//           params: {
//             screen: 'Home'
//           }
//         });
//       }
//     } catch (error) {
//       // @ts-ignore
//       const errorMessage =
//         error?.response?.data?.error ?? error?.response?.message;
//       showErrorToast(errorMessage);
//     } finally {
//       toggleIsSubmitting();
//     }
//   }

//   function handleForgotPasswordPress() {
//     navigation.navigate('CheckResetPassword');
//   }

//   return (
//     <SafeAreaView className='flex-1'>
//       {isSubmitting && <LoadingModal />}
//       <KeyboardAvoid>
//         {/* ... ваш існуючий JSX до кнопки Login ... */}

//         <View className='mx-5 mt-10'>
//           {/* ... ваші TextInput та кнопка Forgot password ... */}

//           <Button onPress={handleSubmit(handleLogin)} disabled={!isValid}>
//             Login
//           </Button>

//           {/* BIOMETRIC_INTEGRATION: Додаємо кнопку для біометрії */}
//           <View className='my-4'>
//             <BiometricLoginButton
//               onLoginSuccess={handleBiometricLoginSuccess}
//             />
//           </View>

//           <TouchableOpacity
//             onPress={handleCreatePress}
//             className='flex-row items-center justify-center mt-5'>
//             {' '}
//             {/* Зменшив відступ */}
//             <TextSecondary className='text-base font-int-medium mr-1'>
//               Don't have an account?
//             </TextSecondary>
//             <TextSecondary className='text-base font-int-medium text-primary'>
//               Create one
//             </TextSecondary>
//           </TouchableOpacity>
//           <AuthFooter />
//         </View>
//       </KeyboardAvoid>
//     </SafeAreaView>
//   );
// }

// export default LoginScreen;