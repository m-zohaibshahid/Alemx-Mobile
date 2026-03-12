import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import { useGetOTP, useVerifyOTP } from 'services/user/use-change-password';
import { showErrorToast } from 'lib/utils/toast';

type ChangePasswordOTPRouteProp = RouteProp<
  MyProfileStackParamList,
  'ChangePasswordOTP'
>

const ChangePasswordOTPScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordOTP'>['navigation']>();
  const route = useRoute<ChangePasswordOTPRouteProp>();
  const { user_id, identity, current_password } = route.params;
  
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [hasResentCode, setHasResentCode] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);
  
  // API hooks
  const getOTPMutation = useGetOTP();
  const verifyOTP = useVerifyOTP();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleOtpChange = useCallback((value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [otp]);

  const handleKeyPress = useCallback((key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  const handleVerify = useCallback(async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    if (code.length !== 4) {
      Alert.alert('Error', 'Please enter the complete 4-digit code');
      return;
    }

    setIsLoading(true);
    
    try {
      const verifyOTPResult = await verifyOTP.mutateAsync({
        otp_code: code,
        user_id: user_id,
      });

      if(verifyOTPResult.success){
        // Navigate to new password screen with current password and OTP
        navigation.navigate('ChangePasswordNew', {
          reset_token: verifyOTPResult.data.reset_token,
        });
      }else {
        showErrorToast('Please enter your correct otp');
      }

    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      
      const errorData = error?.response?.data;
      const errorMessage = errorData?.error;
      const errorDetail = errorData?.message || errorMessage;
      
      let message = 'Invalid OTP code. Please try again.';
      
      if (errorMessage === 'OTPNotFound') {
        message = 'OTP code not found or expired. Please request a new code.';
      } else if (errorDetail) {
        message = typeof errorDetail === 'string' ? errorDetail : message;
      } else if (error?.message) {
        message = error.message;
      }
      
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
    }
  }, [otp, user_id, , navigation, current_password]);

  const handleResendCode = useCallback(async () => {
    try {
      // Resend OTP
      const otpResult = await getOTPMutation.mutateAsync({
        identity,
      });
     
      if (otpResult.success) {
        // Mark that we've resent the code to show updated message
        setHasResentCode(true);
        Alert.alert('Success', 'OTP code has been resent to your email');
      } else {
        Alert.alert('Error', 'Failed to resend OTP. Please try again.');
      }
    } catch (error: any) {
      console.error('Error resending OTP:', error);
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
    }
  }, [user_id, identity, getOTPMutation]);

  // Auto-verify when all 4 digits are entered
  useEffect(() => {
    const otpCode = otp.join('');
    if (otpCode.length === 4 && !isLoading) {
      handleVerify(otpCode);
    }
  }, [otp, handleVerify]);

  return (
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      
      <ScreenHeader
        title="OTP Verification"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-6">
        {/* Instruction Text */}
        <View className="mt-8 mb-8 px-6">
       <Text className="font-inter font-normal n text-[16px] text-center align-middle text-gray-300">
          Enter the 4-digit code we sent to {identity}
            </Text>
            </View>


        {/* OTP Input Fields */}
        <View className="flex-row justify-center space-x-4 mb-8 gap-3">
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                if (ref) inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              keyboardType="numeric"
              maxLength={1}
              className="w-16 h-16 bg-dark-blue-2 border border-gray-600 rounded-2xl text-center text-white text-xl font-semibold"
              style={{
                backgroundColor: '#2A2B3A',
                borderColor: digit ?   '#3A3C4A' : '#2968c2',
                borderWidth: 1,
                borderRadius: 12,
                width: 64,
                height: 64,
                textAlign: 'center',
                color: '#FFFFFF',
                fontSize: 20,
                fontFamily: 'Inter-SemiBold',
              }}
            />
          ))}
        </View>

        {/* Resend Code Link */}
        <TouchableOpacity onPress={handleResendCode} className="mb-7 ]">
          <Text className="font-inter text-[15px] leading-6 text-gray-200 text-center px-6 text-wrap">
            {hasResentCode 
              ? "Still didn't receive the code?                       Try checking your spam folder. "
              : "Didn't receive the code? "
            }
            <Text className="text-red font-medium text-wrap px-3 ">Send again</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChangePasswordOTPScreen;
