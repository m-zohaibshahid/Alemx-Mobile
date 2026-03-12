import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import CustomTextInput from 'components/CustomTextInput';
import IconButton from 'components/icon-button';
import LoadingModal from 'components/modals/loading';
import { useChangePassword } from 'services/user/use-change-password';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

// Icons
import EyeIcon from 'assets/svgs/passwordShowIcon.svg';
import OffEyeIcon from 'assets/svgs/off-eye.svg';
import LockIcon from 'assets/svgs/passwordLockIcon.svg';
import useUser from 'store/user';

interface PasswordRequirement {
  id: string;
  text: string;
  isValid: boolean;
}

type ChangePasswordNewRouteProp = RouteProp<
  MyProfileStackParamList,
  'ChangePasswordNew'
>

const ChangePasswordNewScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordNew'>['navigation']>();
  const route = useRoute<ChangePasswordNewRouteProp>();
  const { reset_token } = route.params;
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isConfirmPasswordFocused, setIsConfirmPasswordFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const user = useUser(state => state.user);
  
  // API hook
  const changePasswordMutation = useChangePassword();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Password strength calculation
  const getPasswordStrength = useCallback((password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return Math.min(strength, 100);
  }, []);

  const passwordStrength = getPasswordStrength(newPassword);

  // Password requirements validation
  const passwordRequirements: PasswordRequirement[] = [
    {
      id: 'length',
      text: 'Minimum 8 characters',
      isValid: newPassword.length >= 8
    },
    {
      id: 'case',
      text: 'Upper and lowercase letters',
      isValid: /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)
    },
    {
      id: 'number',
      text: 'Numbers',
      isValid: /[0-9]/.test(newPassword)
    },
    {
      id: 'special',
      text: 'Special characters (including punctuation)',
      isValid: /[^A-Za-z0-9]/.test(newPassword)
    }
  ];

  const handleUpdatePassword = useCallback(async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      showErrorToast('Please enter both passwords');
      return;
    }

    if (newPassword !== confirmPassword) {
      showErrorToast('Passwords do not match');
      return;
    }

    if (passwordStrength < 100) {
      showErrorToast('Password does not meet all requirements');
      return;
    }

    setIsLoading(true);
    
    try {
      // Call the change password API
      const result = await changePasswordMutation.mutateAsync({
        user_id: user?.user_id!,
        reset_token: reset_token,
        new_password: newPassword,
      });
      if (result.success) {
        // Show success message and navigate to success screen
        showSuccessToast('Password updated successfully!');
        navigation.navigate('ChangePasswordSuccess');
      } else {
        // Handle API response error
        showErrorToast('Failed to change password. Please try again.');
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      
      // Handle different types of errors
      let errorMessage = 'Failed to change password. Please try again.';
      
      if (error.response?.data?.error) {
        if (error.response.data.error === 'OTPNotFound') {
          errorMessage = 'Invalid OTP';
        } else if (error.response.data.error.includes('same') || error.response.data.error.includes('current') || error.response.data.error.includes('new')) {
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
      setIsLoading(false);
    }
  }, [newPassword, confirmPassword, passwordStrength, reset_token, changePasswordMutation, navigation]);

  const isUpdateDisabled = false; // Button always enabled

  const getStrengthColor = (strength: number) => {
    if (strength < 25) return '#FF4444';
    if (strength < 50) return '#FF8800';
    if (strength < 75) return '#FFBB00';
    return '#00BB00';
  };

  const getStrengthText = (strength: number) => {
    if (strength < 25) return 'Weak';
    if (strength < 50) return 'Fair';
    if (strength < 75) return 'Good';
    return 'Strong';
  };

  return (
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      
      <ScreenHeader
        title="Set new password"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-6">
        {/* Instruction Text */}
        <View className="mt-8 mb-6 px-6">
          <Text className="font-regular text-base font-[700] text-gray-300 text-center px-9 text-wrap">
            {isConfirmPasswordFocused ? "Enter your new password below" : "Enter your new password to continue"}
          </Text>
        </View>

        {/* New Password Input */}
        <View 
        // className={passwordStrength >= 100 ? "mb-8 " : "mb-4" }
        className={`rounded-lg border focus:border-blue-500 ${passwordStrength >= 100 ? "mb-8" : "mb-4"}`} >
          <CustomTextInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Enter new password"
            secureTextEntry={!isNewPasswordVisible}
            leftIcon={<LockIcon width={20} height={20} color="#717171" />}
            rightIcon={
              <IconButton onPress={() => setIsNewPasswordVisible(!isNewPasswordVisible)}>
                {isNewPasswordVisible ? (
                  <OffEyeIcon width={20} height={20} color="#717171" />
                ) : (
                  <EyeIcon width={20} height={20} color="#717171" />
                )}
              </IconButton>
            }
          />
        </View>

        {/* Password Strength Indicator - Only show when not all requirements are met */}
        {newPassword.length > 0 && passwordStrength < 100 && (
          <View className="mb-6">
            <Text className="font-inter text-base font-bold text-white mb-3">
              Password Strength
            </Text>
            <View className="h-3 bg-gray-700 rounded-full overflow-hidden flex-row">
              {[0, 1, 2, 3].map((segment) => (
                <View 
                  key={segment}
                  className={`flex-1 h-full ${
                    segment === 0 ? 'rounded-l-full' : 
                    segment === 3 ? 'rounded-r-full' : ''
                  } ${
                    segment < Math.floor(passwordStrength / 25) 
                      ? 'bg-orange-500' 
                      : 'bg-gray-700'
                  }`}
                  style={{
                    marginRight: segment < 3 ? 2 : 0
                  }}
                />
              ))}
            </View>
          </View>
        )}

        {/* Password Requirements - Only show when not all requirements are met */}
        {newPassword.length > 0 && passwordStrength < 100 && (
          <View className="mb-6">
            <Text className="font-inter text-base font-bold text-white mb-3">
              To create password use:
            </Text>
            {passwordRequirements.map((requirement) => (
              <View key={requirement.id} className="flex-row items-center mb-2">
                <View 
                  className={`w-5 h-5 rounded-full mr-3 items-center justify-center ${
                    requirement.isValid ? 'bg-green-500' : 'bg-red-500'
                  }`}
                >
                  {requirement.isValid ? (
                    <Text className="text-white text-xs font-bold">✓</Text>
                  ) : (
                    <Text className="text-white text-xs font-bold">✗</Text>
                  )}
                </View>
                <Text className="font-inter text-sm font-normal text-gray-400">
                  {requirement.text}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Confirm Password Input */}
        <View className="mb-8">
          <CustomTextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            secureTextEntry={!isConfirmPasswordVisible}
            leftIcon={<LockIcon width={20} height={20} color="#717171" />}
            // rightIcon={
              // <IconButton onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}>
              //   <EyeIcon width={20} height={20} color="#717171" />
              // </IconButton>
            // }
            containerStyle={{
              borderColor:
                confirmPassword.length > 0 && newPassword !== confirmPassword // 🔴 added condition
                  ? "#EF4444" // show red border when error (passwords don't match)
                  : isConfirmPasswordFocused
                    ? "#3B82F6" // Blue when focused
                    : confirmPassword.length > 0
                      ? newPassword === confirmPassword
                        ? "#3B82F6" // ✅ Blue when passwords match
                        : "#EF4444" // ❌ Red when passwords don't match
                      : "#3A3C4A", // Default gray
            }}
            onFocus={() => setIsConfirmPasswordFocused(true)}
            onBlur={() => setIsConfirmPasswordFocused(false)}
          />
          {/* {confirmPassword && newPassword !== confirmPassword && ( */}
            {/* // <Text className="font-inter text-sm font-normal text-red-400 mt-2">
            //   Passwords do not match
            // </Text>
          // )} */}
        </View>

        {/* Update Button */}
        <TouchableOpacity
          className={`rounded-xl h-14 justify-center items-center ${
            isUpdateDisabled 
              ? 'bg-gray-600' 
              : 'bg-red-8'
          }`}
          onPress={handleUpdatePassword}
          activeOpacity={0.8}
        >
          <Text className={`font-inter text-base font-semibold ${
            isUpdateDisabled ? 'text-gray-400' : 'text-white'
          }`}>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChangePasswordNewScreen;
